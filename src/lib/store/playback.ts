import { radioPicks } from "@/lib/music/radio";
import { useVideoSession } from "./video-session";
import { recordPlayback } from "./diagnostics";
import type { StoreApi } from "zustand";
import type { LibraryState } from "./library-store";
import { audioEngine } from "@/lib/music/audio-engine";
import { getAudio, getCover, kvSet, patchTrack } from "@/lib/music/db";
import { objectUrlForCover } from "@/lib/music/covers";
import { EQ_PRESETS, type PlaybackSession, type RepeatMode } from "@/lib/music/types";
import { shuffleArray } from "./queue";
import { syncMediaSession } from "./media-session";

let sleepTimer: number | null = null;
let persistTimer: number | null = null;

export const playbackRequests = { current: 0, fading: false, attemptedFadeFor: -1 };

export function persistNow(get: () => LibraryState) {
  const s = get();
  const session: PlaybackSession = {
    currentId: s.currentId, queue: s.queue, index: s.index, position: s.currentTime,
    shuffle: s.shuffle, repeat: s.repeat, volume: s.volume,
  };
  void kvSet("session", session).catch(() => recordPlayback("session-save-failed"));
}
export function persistSoon(get: () => LibraryState) {
  if (persistTimer) window.clearTimeout(persistTimer);
  persistTimer = window.setTimeout(() => {
    persistNow(get);
    void kvSet("settings", get().settings).catch(() => recordPlayback("settings-save-failed"));
  }, 400);
}

const prepared = new Map<string, Blob>();
const loading = new Set<string>();
const rejected = new Set<string>();
const PREPARE_LIMIT = 48 * 1024 * 1024;
let preparePlan: string[] = [];
export function radioFor(state: Pick<LibraryState, "tracks" | "currentId" | "queue" | "index">) {
  const tail = state.queue.at(-1) ?? state.currentId;
  return radioPicks(state.tracks, state.tracks.find((track) => track.id === tail),
    [...state.queue.slice(state.index + 1), ...rejected]);
}
export function prepareUpcoming(state: LibraryState) {
  const queued = state.queue.slice(state.index + 1, state.index + 4);
  if (state.repeat === "all") queued.push(state.queue[0] ?? "");
  else if (state.settings.radio !== false && queued.length < 3) queued.push(...radioFor(state).slice(0, 3 - queued.length).map(({ id }) => id));
  preparePlan = [...new Set(queued.filter(Boolean))].slice(0, 3);
  for (const id of prepared.keys()) if (!preparePlan.includes(id)) prepared.delete(id);
  for (const id of preparePlan) {
    if (prepared.has(id) || loading.has(id)) continue;
    loading.add(id);
    void getAudio(id).then((blob) => {
      const bytes = [...prepared.values()].reduce((total, file) => total + file.size, 0);
      if (blob && preparePlan.includes(id) && bytes + blob.size <= PREPARE_LIMIT) prepared.set(id, blob);
    }).catch(() => {}).finally(() => loading.delete(id));
  }
}
export function forgetPrepared(id: string) { prepared.delete(id); }

export let wantsPlayback = false;
let interruptions = 0;
let continuation = 0;
let continuing = false;
let needsGesture = false;
export function stopPlaybackIntent() {
  wantsPlayback = false;
  playbackRequests.current += 1;
}
export function recoverPlayback(get: () => LibraryState) {
  if (!wantsPlayback || needsGesture || videoOwnsMediaSession || continuing ||
      get().playbackStatus !== "interrupted" || interruptions >= 1 || !audioEngine.element.paused) return;
  if (!audioEngine.element.currentSrc || audioEngine.element.ended) return;
  interruptions += 1;
  recordPlayback("resume-attempt");
  void audioEngine.play();
}
export function confirmPlayback() {
  interruptions = 0;
  needsGesture = false;
  rejected.clear();
}
export function handlePlaybackError(code?: string) {
  recordPlayback(code ?? "media-error");
  if (code === "NotAllowedError") needsGesture = true;
}
export let videoOwnsMediaSession = false;

export function claimVideoMediaSession(active: boolean) {
  videoOwnsMediaSession = active;
  if (active) stopPlaybackIntent();
}

export function applyMedia(get: () => LibraryState) {
  const { currentId, tracks } = get();
  const track = tracks.find((t) => t.id === currentId) ?? null;
  void (async () => {
    const cover = track?.hasCover ? await objectUrlForCover(track.id, () => getCover(track.id)).catch(() => null) : null;
    const s = get();
    if (s.currentId !== currentId || videoOwnsMediaSession) return;
    syncMediaSession(track, s.isPlaying, s.currentTime, s.duration || track?.duration || 0, cover, s.settings.speed ?? 1, {
      play: () => { if (audioEngine.element.paused) void get().togglePlay(); },
      pause: () => { get().pauseMusic(); },
      next: () => void get().next(),
      previous: () => void get().prev(),
      seek: (time) => get().seek(time),
    });
  })();
}

type PlaybackActions = Pick<LibraryState,
  "setLoop" | "setCrossfade" | "setSpeed" | "playTrack" | "togglePlay" | "next" | "prev" |
  "pauseMusic" | "setRadio" | "seek" | "setVolume" | "toggleShuffle" | "cycleRepeat" | "setEq" | "setSleep"
>;

export function createPlaybackActions(set: StoreApi<LibraryState>["setState"], get: () => LibraryState): PlaybackActions {
  return {
    setRadio: (enabled) => {
      set({ settings: { ...get().settings, radio: enabled } });
      persistSoon(get);
    },
    pauseMusic: () => {
      stopPlaybackIntent();
      audioEngine.pause();
      set({ isPlaying: false, playbackStatus: "paused" });
      persistNow(get);
      applyMedia(get);
    },
    setLoop: (loop) => set({ loop }),
    setCrossfade: (seconds) => {
      set({ settings: { ...get().settings, crossfade: seconds } });
      persistSoon(get);
    },
    setSpeed: (speed) => {
      audioEngine.setSpeed(speed);
      set({ settings: { ...get().settings, speed } });
      applyMedia(get);
      persistSoon(get);
    },
    playTrack: async (id, queue, options) => {
      const request = ++playbackRequests.current;
      const state = get();
      const track = state.tracks.find((t) => t.id === id);
      if (!track) return false;
      if (!options?.automatic && !options?.fade) { confirmPlayback(); wantsPlayback = true; }
      if (!options?.fade) set({ playbackStatus: "loading" });
      const baseQueue = queue && queue.length > 0 ? queue : state.tracks.map((t) => t.id);
      const ordered = queue && queue.length > 0 ? baseQueue : state.shuffle ? shuffleArray(baseQueue, id) : baseQueue;
      const index = options?.index ?? Math.max(0, ordered.indexOf(id));
      const blob = prepared.get(id) ?? await getAudio(id).catch(() => undefined);
      if (request !== playbackRequests.current) return false;
      if (!blob) {
        rejected.add(id);
        recordPlayback("missing-file");
        set({ playbackStatus: audioEngine.element.paused ? "error" : "playing", toast: "No se encontró el archivo de audio" });
        return false;
      }
      const fade = options?.fade;
      const changed = fade ? await audioEngine.crossfade(blob, fade,
        () => request === playbackRequests.current && get().queue === state.queue && get().isPlaying && !get().loop &&
          !get().sleepEndOfTrack && get().repeat !== "one" && Boolean(get().settings.crossfade)) : false;
      if (request !== playbackRequests.current) return false;
      if (fade && !changed) return false;
      const liveQueue = get().queue;
      const queueEdited = queue === state.queue && liveQueue !== state.queue;
      const actualQueue = queueEdited ? liveQueue : ordered;
      if (queueEdited && !liveQueue.includes(id)) return false;
      if (!changed) audioEngine.load(blob, 0);
      set({
        currentId: id, queue: actualQueue, index: queueEdited ? actualQueue.indexOf(id) : index, repeat: options?.repeat ?? get().repeat,
        radioTrack: options?.radio ?? false, playbackStatus: changed ? "playing" : "loading",
        isPlaying: changed, currentTime: changed ? audioEngine.currentTime() : 0, duration: changed ? audioEngine.duration() : 0, loop: null,
      });
      if (changed) useVideoSession.getState().release?.();
      if (get().settings.crossfade) audioEngine.enableGraph();
      audioEngine.setVolume(get().volume);
      audioEngine.setSpeed(get().settings.speed ?? 1);
      const playing = changed || await audioEngine.play();
      if (request !== playbackRequests.current) return false;
      const latest = get().tracks.find((entry) => entry.id === id);
      if (playing && latest) {
        const nextTrack = { ...latest, playCount: latest.playCount + 1, lastPlayedAt: Date.now() };
        set({ tracks: get().tracks.map((entry) => entry.id === id ? nextTrack : entry) });
        void patchTrack(id, { playCount: nextTrack.playCount, lastPlayedAt: nextTrack.lastPlayedAt }).catch(() => set({ toast: "No se pudo guardar el historial" }));
      }
      if (!playing && !needsGesture) rejected.add(id);
      persistSoon(get);
      applyMedia(get);
      return playing;
    },

    togglePlay: async () => {
      const { currentId, isPlaying, tracks, queue } = get();
      if (!currentId) {
        const first = tracks[0];
        if (first) await get().playTrack(first.id, queue.length ? queue : tracks.map((t) => t.id));
        return;
      }
      if (isPlaying || (wantsPlayback && get().playbackStatus === "loading") || !audioEngine.element.paused) {
        get().pauseMusic();
        return;
      }
      wantsPlayback = true;
      confirmPlayback();
      set({ playbackStatus: "loading" });
      await audioEngine.play();
      persistSoon(get);
      applyMedia(get);
    },

    next: async () => {
      if (continuing) {
        stopPlaybackIntent();
        continuation += 1;
        continuing = false;
      }
      wantsPlayback = true;
      confirmPlayback();
      await advance(get, false);
    },

    prev: async () => {
      const { queue, index, currentId, repeat } = get();
      if (index <= 0 && repeat !== "all") {
        get().seek(0);
        return;
      }
      const prevIndex = index <= 0 ? queue.length - 1 : index - 1;
      const id = queue[prevIndex] ?? currentId;
      if (id) await get().playTrack(id, queue, { index: prevIndex });
    },

    seek: (time) => {
      const accepted = audioEngine.seek(time);
      if (accepted === undefined) return;
      set({ currentTime: accepted });
      applyMedia(get);
      persistSoon(get);
    },

    setVolume: (volume) => {
      audioEngine.setVolume(volume);
      set({ volume });
      persistSoon(get);
    },

    toggleShuffle: () => {
      const { shuffle, queue, currentId } = get();
      const next = !shuffle;
      const ordered = next && currentId ? shuffleArray(queue, currentId) : queue;
      const index = currentId ? Math.max(0, ordered.indexOf(currentId)) : 0;
      set({ shuffle: next, queue: ordered, index });
      persistSoon(get);
    },

    cycleRepeat: () => {
      const order: RepeatMode[] = ["off", "all", "one"];
      const current = get().repeat;
      const next = order[(order.indexOf(current) + 1) % order.length]!;
      set({ repeat: next });
      persistSoon(get);
    },

    setEq: (preset, gains) => {
      const eqGains = gains ?? [...EQ_PRESETS[preset].gains];
      audioEngine.setEq(preset, eqGains);
      if (eqGains.some(Boolean) && get().isPlaying) audioEngine.enableGraph();
      const settings = { ...get().settings, eqPreset: preset, eqGains };
      set({ settings });
      persistSoon(get);
    },

    setSleep: (minutes) => {
      if (sleepTimer) window.clearTimeout(sleepTimer);
      if (minutes === null) {
        set({ sleepUntil: null, sleepEndOfTrack: false, showSleep: false, toast: "Temporizador cancelado" });
        return;
      }
      if (minutes === "end") {
        set({ sleepEndOfTrack: true, sleepUntil: null, showSleep: false, toast: "Se detendrá al terminar la canción" });
        return;
      }
      const sleepUntil = Date.now() + minutes * 60 * 1000;
      sleepTimer = window.setTimeout(() => {
        get().pauseMusic();
        set({ sleepUntil: null, toast: "Temporizador: reproducción detenida" });
      }, minutes * 60 * 1000);
      set({ sleepUntil, sleepEndOfTrack: false, showSleep: false, toast: `Temporizador: ${minutes} min` });
    },

  };
}

export async function advance(get: () => LibraryState, automatic: boolean) {
  if (!wantsPlayback || (automatic && continuing)) return;
  const initial = get();
  const end = initial.queue.length;
  const candidates: Array<{ id: string; index?: number; radio?: boolean }> = [];
  for (let index = initial.index + 1; index < end; index += 1) {
    const id = initial.queue[index];
    if (id) candidates.push({ id, index });
  }
  if (initial.repeat === "all") {
    for (let index = 0; index <= initial.index; index += 1) {
      const id = initial.queue[index];
      if (id) candidates.push({ id, index });
    }
  } else if (initial.settings.radio !== false) {
    candidates.push(...radioFor(initial).map(({ id }) => ({ id, radio: true })));
  }
  const run = ++continuation;
  continuing = true;
  try {
    let attempts = 0;
    for (const candidate of candidates) {
      if (!wantsPlayback || needsGesture || attempts >= 6) break;
      if (rejected.has(candidate.id)) continue;
      if (candidate.radio && get().settings.radio === false) break;
      attempts += 1;
      const expected = playbackRequests.current + 1;
      const ordered = candidate.radio ? [...initial.queue.slice(0, initial.index + 1).slice(-39), candidate.id] : initial.queue;
      const success = await get().playTrack(candidate.id, ordered, {
        index: candidate.index ?? ordered.length - 1, automatic: true, radio: candidate.radio,
      });
      if (playbackRequests.current !== expected || success) return;
    }
    if (!needsGesture && wantsPlayback) get().pauseMusic();
  } finally { if (run === continuation) continuing = false; }
}
