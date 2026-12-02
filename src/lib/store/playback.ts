import type { StoreApi } from "zustand";
import type { LibraryState } from "./library-store";
import { audioEngine } from "@/lib/music/audio-engine";
import { getAudio, getCover, kvSet, putTrack } from "@/lib/music/db";
import { objectUrlForCover } from "@/lib/music/covers";
import { EQ_PRESETS, type PlaybackSession, type RepeatMode } from "@/lib/music/types";
import { shuffleArray } from "./queue";
import { syncMediaSession } from "./media-session";

let sleepTimer: number | null = null;
let persistTimer: number | null = null;

export const playbackRequests = { current: 0, fading: false, attemptedFadeFor: -1 };

export function persistSoon(get: () => LibraryState) {
  if (persistTimer) window.clearTimeout(persistTimer);
  persistTimer = window.setTimeout(() => {
    const s = get();
    const session: PlaybackSession = {
      currentId: s.currentId,
      queue: s.queue,
      index: s.index,
      position: s.currentTime,
      shuffle: s.shuffle,
      repeat: s.repeat,
      volume: s.volume,
    };
    void kvSet("session", session).catch(() => {});
    void kvSet("settings", s.settings).catch(() => {});
  }, 400);
}

export let videoOwnsMediaSession = false;

export function claimVideoMediaSession(active: boolean) {
  videoOwnsMediaSession = active;
}

export function applyMedia(get: () => LibraryState) {
  const { currentId, tracks } = get();
  const track = tracks.find((t) => t.id === currentId) ?? null;
  void (async () => {
    const cover = track?.hasCover ? await objectUrlForCover(track.id, () => getCover(track.id)).catch(() => null) : null;
    const s = get();
    if (s.currentId !== currentId || videoOwnsMediaSession) return;
    syncMediaSession(track, s.isPlaying, s.currentTime, s.duration || track?.duration || 0, cover, {
      play: () => { if (!get().isPlaying) void get().togglePlay(); },
      pause: () => { if (get().isPlaying) void get().togglePlay(); },
      next: () => void get().next(),
      previous: () => void get().prev(),
      seek: (time) => get().seek(time),
    });
  })();
}

type PlaybackActions = Pick<LibraryState,
  "setLoop" | "setCrossfade" | "setSpeed" | "playTrack" | "togglePlay" | "next" | "prev" |
  "seek" | "setVolume" | "toggleShuffle" | "cycleRepeat" | "setEq" | "setSleep"
>;

export function createPlaybackActions(set: StoreApi<LibraryState>["setState"], get: () => LibraryState): PlaybackActions {
  return {
    setLoop: (loop) => set({ loop }),
    setCrossfade: (seconds) => {
      set({ settings: { ...get().settings, crossfade: seconds } });
      persistSoon(get);
    },
    setSpeed: (speed) => {
      audioEngine.setSpeed(speed);
      set({ settings: { ...get().settings, speed } });
      persistSoon(get);
    },
    playTrack: async (id, queue, options) => {
      const request = ++playbackRequests.current;
      const state = get();
      const track = state.tracks.find((t) => t.id === id);
      if (!track) return;
      const baseQueue = queue && queue.length > 0 ? queue : state.tracks.map((t) => t.id);
      const ordered = queue && queue.length > 0 ? baseQueue : state.shuffle ? shuffleArray(baseQueue, id) : baseQueue;
      const index = options?.index ?? Math.max(0, ordered.indexOf(id));
      const blob = await getAudio(id).catch(() => undefined);
      if (request !== playbackRequests.current) return;
      if (!blob) {
        set({ toast: "No se encontró el archivo de audio" });
        return;
      }
      const fade = options?.fade;
      const changed = fade ? await audioEngine.crossfade(blob, fade,
        () => request === playbackRequests.current && get().queue === state.queue && get().isPlaying && !get().loop &&
          !get().sleepEndOfTrack && get().repeat !== "one" && Boolean(get().settings.crossfade)) : false;
      if (request !== playbackRequests.current) return;
      if (fade && !changed) return;
      if (!changed) audioEngine.load(blob, 0);
      set({
        currentId: id, queue: ordered, index, repeat: options?.repeat ?? get().repeat,
        isPlaying: changed, currentTime: changed ? audioEngine.currentTime() : 0, duration: changed ? audioEngine.duration() : 0, loop: null,
      });
      audioEngine.setVolume(get().volume);
      audioEngine.setSpeed(get().settings.speed ?? 1);
      const playing = changed || await audioEngine.play();
      if (request !== playbackRequests.current) return;
      const latest = get().tracks.find((entry) => entry.id === id);
      if (playing && latest) {
        const nextTrack = { ...latest, playCount: latest.playCount + 1, lastPlayedAt: Date.now() };
        set({ tracks: get().tracks.map((entry) => entry.id === id ? nextTrack : entry) });
        void putTrack(nextTrack).catch(() => set({ toast: "No se pudo guardar el historial" }));
      }
      persistSoon(get);
      applyMedia(get);
    },

    togglePlay: async () => {
      const { currentId, isPlaying, tracks, queue } = get();
      if (!currentId) {
        const first = tracks[0];
        if (first) await get().playTrack(first.id, queue.length ? queue : tracks.map((t) => t.id));
        return;
      }
      if (isPlaying) {
        audioEngine.pause();
        set({ isPlaying: false });
      } else {
        const request = playbackRequests.current;
        const playing = await audioEngine.play();
        if (request !== playbackRequests.current) return;
        set({ isPlaying: playing });
      }
      persistSoon(get);
      applyMedia(get);
    },

    next: async () => {
      const { queue, index, repeat, currentId } = get();
      if (queue.length === 0) return;
      let nextIndex = index + 1;
      if (nextIndex >= queue.length) {
        if (repeat === "all") nextIndex = 0;
        else {
          audioEngine.pause();
          set({ isPlaying: false });
          return;
        }
      }
      const id = queue[nextIndex] ?? currentId;
      if (id) await get().playTrack(id, queue, { index: nextIndex });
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
        audioEngine.pause();
        set({ isPlaying: false, sleepUntil: null, toast: "Temporizador: reproducción detenida" });
      }, minutes * 60 * 1000);
      set({ sleepUntil, sleepEndOfTrack: false, showSleep: false, toast: `Temporizador: ${minutes} min` });
    },

  };
}
