import { create } from "zustand";
import { audioEngine } from "@/lib/music/audio-engine";
import {
  deletePlaylistRecord,
  deleteTrackRecord,
  getAllPlaylists,
  getAllTracks,
  getAudio,
  getCover,
  kvGet,
  kvSet,
  putAudio,
  putCover,
  putPlaylist,
  putTrack,
  defaultSession,
  defaultSettings,
} from "@/lib/music/db";
import { objectUrlForCover, revokeCoverUrl } from "@/lib/music/covers";
import { parseTrackFile } from "@/lib/music/metadata";
import { storeAudioFile, loadAudioFile, deleteAudioFile } from "@/lib/music/fs";
import { DEMO_SPECS, renderDemo } from "@/lib/music/wav";
import {
  albumKey,
  artistKey,
  EQ_PRESETS,
  type AppSettings,
  type EqPresetId,
  type LibraryFilter,
  type LibrarySort,
  type PlaybackSession,
  type Playlist,
  type RepeatMode,
  type SmartPlaylistKind,
  type Track,
} from "@/lib/music/types";
import { uniqueId } from "@/lib/utils";
import { syncMediaSession } from "./media-session";

type ContextTarget = { type: "track"; id: string } | { type: "playlist"; id: string } | null;

type LibraryState = {
  hydrated: boolean;
  tracks: Track[];
  playlists: Playlist[];
  settings: AppSettings;
  filter: LibraryFilter;
  sort: LibrarySort;
  currentId: string | null;
  queue: string[];
  index: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  shuffle: boolean;
  repeat: RepeatMode;
  volume: number;
  showPlayer: boolean;
  showQueue: boolean;
  showEq: boolean;
  showLyrics: boolean;
  showInfo: boolean;
  infoTrackId: string | null;
  showSleep: boolean;
  context: ContextTarget;
  playlistPickerFor: string | null;
  sleepUntil: number | null;
  sleepEndOfTrack: boolean;
  importing: boolean;
  importProgress: { done: number; total: number };
  error: string | null;
  toast: string | null;
  hydrate: () => Promise<void>;
  importFiles: (files: FileList | File[]) => Promise<void>;
  loadDemos: () => Promise<void>;
  playTrack: (id: string, queue?: string[]) => Promise<void>;
  togglePlay: () => Promise<void>;
  next: () => Promise<void>;
  prev: () => Promise<void>;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  toggleFavorite: (id: string) => Promise<void>;
  addToQueue: (id: string) => void;
  playNext: (id: string) => void;
  removeFromQueue: (queueIndex: number) => void;
  reorderQueue: (from: number, to: number) => void;
  playFromQueue: (queueIndex: number) => Promise<void>;
  createPlaylist: (name: string, description?: string) => Promise<string>;
  updatePlaylist: (id: string, patch: Partial<Pick<Playlist, "name" | "description" | "trackIds">>) => Promise<void>;
  deletePlaylist: (id: string) => Promise<void>;
  addToPlaylist: (playlistId: string, trackId: string) => Promise<void>;
  removeFromPlaylist: (playlistId: string, trackId: string) => Promise<void>;
  reorderPlaylist: (playlistId: string, from: number, to: number) => Promise<void>;
  deleteFromLibrary: (id: string) => Promise<void>;
  setLyrics: (id: string, lyrics: string) => Promise<void>;
  setEq: (preset: EqPresetId, gains?: number[]) => void;
  setSleep: (minutes: number | "end" | null) => void;
  setFilter: (filter: LibraryFilter) => void;
  setSort: (sort: LibrarySort) => void;
  openPlayer: () => void;
  closePlayer: () => void;
  setShowQueue: (open: boolean) => void;
  setShowEq: (open: boolean) => void;
  setShowLyrics: (open: boolean) => void;
  setShowInfo: (open: boolean, trackId?: string) => void;
  setShowSleep: (open: boolean) => void;
  setContext: (context: ContextTarget) => void;
  setPlaylistPickerFor: (id: string | null) => void;
  clearToast: () => void;
  shareTrack: (id: string) => Promise<void>;
};

const SMART: Array<{ id: string; name: string; description: string; kind: SmartPlaylistKind }> = [
  { id: "smart_favorites", name: "Favoritos", description: "Canciones que marcaste con corazón.", kind: "favorites" },
  { id: "smart_recent_added", name: "Añadidas recientemente", description: "Lo último que importaste.", kind: "recent-added" },
  { id: "smart_most_played", name: "Más reproducidas", description: "Las que más has escuchado.", kind: "most-played" },
  { id: "smart_recent_played", name: "Reproducidas recientemente", description: "Tu historial cercano.", kind: "recent-played" },
];

let sleepTimer: number | null = null;
let persistTimer: number | null = null;

function smartTrackIds(kind: SmartPlaylistKind, tracks: Track[]): string[] {
  switch (kind) {
    case "favorites":
      return tracks.filter((t) => t.favorite).map((t) => t.id);
    case "recent-added":
      return [...tracks].sort((a, b) => b.addedAt - a.addedAt).slice(0, 40).map((t) => t.id);
    case "most-played":
      return [...tracks]
        .filter((t) => t.playCount > 0)
        .sort((a, b) => b.playCount - a.playCount)
        .slice(0, 40)
        .map((t) => t.id);
    case "recent-played":
      return [...tracks]
        .filter((t) => t.lastPlayedAt)
        .sort((a, b) => (b.lastPlayedAt ?? 0) - (a.lastPlayedAt ?? 0))
        .slice(0, 40)
        .map((t) => t.id);
    default:
      return [];
  }
}

function ensureSmartPlaylists(existing: Playlist[]): Playlist[] {
  const now = Date.now();
  const next = [...existing];
  for (const spec of SMART) {
    if (!next.some((p) => p.id === spec.id)) {
      next.push({
        id: spec.id,
        name: spec.name,
        description: spec.description,
        trackIds: [],
        createdAt: now,
        updatedAt: now,
        smart: spec.kind,
      });
    }
  }
  return next;
}

function shuffleArray<T>(items: T[], keepFirst?: T): T[] {
  const rest = keepFirst ? items.filter((item) => item !== keepFirst) : [...items];
  for (let i = rest.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j]!, rest[i]!];
  }
  return keepFirst ? [keepFirst, ...rest] : rest;
}

function persistSoon(get: () => LibraryState) {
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
    void kvSet("session", session);
    void kvSet("settings", s.settings);
  }, 400);
}

function applyMedia(get: () => LibraryState) {
  const s = get();
  const track = s.tracks.find((t) => t.id === s.currentId) ?? null;
  void (async () => {
    const cover = track?.hasCover ? await objectUrlForCover(track.id, () => getCover(track.id)) : null;
    syncMediaSession(track, s.isPlaying, s.currentTime, s.duration || track?.duration || 0, cover, {
      play: () => void get().togglePlay(),
      pause: () => void get().togglePlay(),
      next: () => void get().next(),
      previous: () => void get().prev(),
      seek: (time) => get().seek(time),
    });
  })();
}

export function useLibrary() {
  return useLibraryStore();
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  hydrated: false,
  tracks: [],
  playlists: [],
  settings: defaultSettings(),
  filter: "songs",
  sort: "added",
  currentId: null,
  queue: [],
  index: 0,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  shuffle: false,
  repeat: "off",
  volume: 0.9,
  showPlayer: false,
  showQueue: false,
  showEq: false,
  showLyrics: false,
  showInfo: false,
  infoTrackId: null,
  showSleep: false,
  context: null,
  playlistPickerFor: null,
  sleepUntil: null,
  sleepEndOfTrack: false,
  importing: false,
  importProgress: { done: 0, total: 0 },
  error: null,
  toast: null,

  hydrate: async () => {
    if (typeof window === "undefined") {
      set({ hydrated: true });
      return;
    }
    try {
      audioEngine.attach({
      onTime: (current, duration) => {
        set({ currentTime: current, duration: duration || get().duration });
        const { sleepUntil, sleepEndOfTrack, isPlaying } = get();
        if (sleepUntil && Date.now() >= sleepUntil && isPlaying) {
          audioEngine.pause();
          set({ isPlaying: false, sleepUntil: null, sleepEndOfTrack: false, toast: "Temporizador: reproducción detenida" });
        }
        if (sleepEndOfTrack && duration > 0 && duration - current < 0.35 && isPlaying) {
          // ended handler will pause via sleep flag
        }
      },
      onEnded: () => {
        const { sleepEndOfTrack, repeat } = get();
        if (sleepEndOfTrack) {
          audioEngine.pause();
          set({ isPlaying: false, sleepEndOfTrack: false, toast: "Temporizador: fin de la canción" });
          return;
        }
        if (repeat === "one") {
          audioEngine.seek(0);
          void audioEngine.play();
          return;
        }
        void get().next();
      },
      onPlay: () => {
        set({ isPlaying: true });
        applyMedia(get);
      },
      onPause: () => {
        set({ isPlaying: false });
        persistSoon(get);
        applyMedia(get);
      },
      onError: (message) => set({ error: message, isPlaying: false, toast: message }),
    });

    const [tracks, playlists, session, settings] = await Promise.all([
      getAllTracks(),
      getAllPlaylists(),
      kvGet<PlaybackSession>("session"),
      kvGet<AppSettings>("settings"),
    ]);
    const smart = ensureSmartPlaylists(playlists);
    for (const playlist of smart) {
      if (!playlists.some((p) => p.id === playlist.id)) await putPlaylist(playlist);
    }
    const restored = session ?? defaultSession();
    const nextSettings = settings ?? defaultSettings();
    audioEngine.setVolume(restored.volume);
    audioEngine.setEq(nextSettings.eqPreset, nextSettings.eqGains);
    set({
      tracks,
      playlists: smart,
      settings: nextSettings,
      currentId: restored.currentId,
      queue: restored.queue,
      index: restored.index,
      currentTime: restored.position,
      shuffle: restored.shuffle,
      repeat: restored.repeat,
      volume: restored.volume,
      hydrated: true,
    });
    if (restored.currentId) {
      const blob = await getAudio(restored.currentId);
      if (blob) await audioEngine.load(blob, restored.position);
      const track = tracks.find((t) => t.id === restored.currentId);
      if (track) set({ duration: track.duration });
      applyMedia(get);
    }
    } catch {
      set({ hydrated: true, toast: "No se pudo restaurar la sesión anterior" });
    }
  },

  importFiles: async (files) => {
    const list = [...files].filter((file) => {
      if (file.size === 0) return false;
      const isAudioType = typeof file.type === "string" && file.type.startsWith("audio/");
      const isSupportedExt = /\.(mp3|m4a|aac|flac|wav|ogg|opus|aiff|aif)$/i.test(file.name || "");
      return isAudioType || isSupportedExt;
    });

    if (list.length === 0) {
      set({ toast: "No se encontraron archivos de audio" });
      return;
    }
    set({ importing: true, importProgress: { done: 0, total: list.length } });
    const added: Track[] = [];
    let failedCount = 0;
    for (let i = 0; i < list.length; i += 1) {
      const file = list[i]!;
      try {
        const meta = await parseTrackFile(file);
        const id = uniqueId("trk");
        const folder =
          "webkitRelativePath" in file && file.webkitRelativePath
            ? file.webkitRelativePath.split("/").slice(0, -1).join("/") || "Importados"
            : "Importados";
        const track: Track = {
          id,
          title: meta.title,
          artist: meta.artist,
          album: meta.album,
          genre: meta.genre,
          year: meta.year,
          duration: meta.duration,
          trackNumber: meta.trackNumber,
          format: meta.format,
          mimeType: meta.mimeType,
          size: file.size,
          folder,
          fileName: file.name,
          addedAt: Date.now(),
          playCount: 0,
          lastPlayedAt: null,
          favorite: false,
          hasCover: Boolean(meta.cover),
          lyrics: null,
          source: "import",
        };
        await storeAudioFile(id, file);
        if (meta.cover) await putCover(id, meta.cover);
        await putTrack(track);
        added.push(track);
      } catch (e) {
        console.warn(`SHINE: No se pudo importar ${file.name}`, e);
        failedCount += 1;
      }
      set({ importProgress: { done: i + 1, total: list.length } });
    }

    let toastMsg = added.length === 1 ? "Canción añadida a tu biblioteca" : `${added.length} canciones añadidas`;
    if (failedCount > 0) {
      toastMsg = added.length > 0
        ? `${added.length} añadidas, ${failedCount} fallaron (formato incompatible)`
        : `No se pudieron importar los archivos (formato no compatible)`;
    }

    set({
      tracks: [...added, ...get().tracks],
      importing: false,
      toast: toastMsg,
    });
    persistSoon(get);
  },

  loadDemos: async () => {
    if (get().tracks.some((t) => t.source === "demo")) {
      set({ toast: "Las piezas de demostración ya están en tu biblioteca" });
      return;
    }
    set({ importing: true, importProgress: { done: 0, total: DEMO_SPECS.length } });
    const added: Track[] = [];
    for (let i = 0; i < DEMO_SPECS.length; i += 1) {
      const spec = DEMO_SPECS[i]!;
      const blob = renderDemo(spec);
      const track: Track = {
        id: spec.id,
        title: spec.title,
        artist: spec.artist,
        album: spec.album,
        genre: spec.genre,
        year: spec.year,
        duration: spec.seconds,
        trackNumber: spec.trackNumber,
        format: "wav",
        mimeType: "audio/wav",
        size: blob.size,
        folder: "Demos SHINE",
        fileName: `${spec.title}.wav`,
        addedAt: Date.now() - (DEMO_SPECS.length - i) * 1000,
        playCount: 0,
        lastPlayedAt: null,
        favorite: false,
        hasCover: false,
        lyrics:
          spec.id === "demo_papermoon"
            ? "[00:01.00]Quiet rooms and paper light\n[00:06.00]A window holding back the night\n[00:12.00]We keep the low notes close"
            : null,
        source: "demo",
      };
      await putAudio(spec.id, blob);
      await putTrack(track);
      added.push(track);
      set({ importProgress: { done: i + 1, total: DEMO_SPECS.length } });
    }
    set({
      tracks: [...added, ...get().tracks],
      importing: false,
      toast: "Seis piezas originales añadidas para explorar SHINE",
    });
  },

  playTrack: async (id, queue) => {
    const state = get();
    const track = state.tracks.find((t) => t.id === id);
    if (!track) return;
    const baseQueue = queue && queue.length > 0 ? queue : state.tracks.map((t) => t.id);
    const ordered = queue && queue.length > 0 ? baseQueue : state.shuffle ? shuffleArray(baseQueue, id) : baseQueue;
    const index = Math.max(0, ordered.indexOf(id));
    const blob = await getAudio(id);
    if (!blob) {
      set({ toast: "No se encontró el archivo de audio" });
      return;
    }
    await audioEngine.load(blob, 0);
    audioEngine.setVolume(state.volume);
    await audioEngine.play();
    const nextTrack: Track = {
      ...track,
      playCount: track.playCount + 1,
      lastPlayedAt: Date.now(),
    };
    await putTrack(nextTrack);
    set({
      currentId: id,
      queue: ordered,
      index,
      isPlaying: true,
      currentTime: 0,
      duration: track.duration,
      tracks: state.tracks.map((t) => (t.id === id ? nextTrack : t)),
    });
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
      await audioEngine.play();
      set({ isPlaying: true });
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
    if (id) await get().playTrack(id, queue);
  },

  prev: async () => {
    const { queue, index, currentTime, currentId } = get();
    if (currentTime > 3) {
      get().seek(0);
      return;
    }
    const prevIndex = index <= 0 ? 0 : index - 1;
    const id = queue[prevIndex] ?? currentId;
    if (id) await get().playTrack(id, queue);
  },

  seek: (time) => {
    audioEngine.seek(time);
    set({ currentTime: time });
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

  toggleFavorite: async (id) => {
    const track = get().tracks.find((t) => t.id === id);
    if (!track) return;
    const next = { ...track, favorite: !track.favorite };
    await putTrack(next);
    set({
      tracks: get().tracks.map((t) => (t.id === id ? next : t)),
      toast: next.favorite ? "Añadida a Favoritos" : "Quitada de Favoritos",
    });
  },

  addToQueue: (id) => {
    if (!get().tracks.some((t) => t.id === id)) return;
    const queue = [...get().queue];
    if (queue.length === 0 && get().currentId) queue.push(get().currentId!);
    queue.push(id);
    set({ queue, toast: "Añadida a la cola" });
    persistSoon(get);
  },

  playNext: (id) => {
    const { queue, index, currentId } = get();
    const nextQueue = [...queue];
    if (nextQueue.length === 0 && currentId) nextQueue.push(currentId);
    nextQueue.splice(index + 1, 0, id);
    set({ queue: nextQueue, toast: "Se reproducirá a continuación" });
    persistSoon(get);
  },

  removeFromQueue: (queueIndex) => {
    const queue = [...get().queue];
    if (queueIndex === get().index) return;
    queue.splice(queueIndex, 1);
    const index = get().index > queueIndex ? get().index - 1 : get().index;
    set({ queue, index });
    persistSoon(get);
  },

  reorderQueue: (from, to) => {
    const queue = [...get().queue];
    const [item] = queue.splice(from, 1);
    if (!item) return;
    queue.splice(to, 0, item);
    const currentId = get().currentId;
    const index = currentId ? Math.max(0, queue.indexOf(currentId)) : 0;
    set({ queue, index });
    persistSoon(get);
  },

  playFromQueue: async (queueIndex) => {
    const id = get().queue[queueIndex];
    if (id) await get().playTrack(id, get().queue);
  },

  createPlaylist: async (name, description = "") => {
    const id = uniqueId("pl");
    const playlist: Playlist = {
      id,
      name: name.trim() || "Nueva playlist",
      description: description.trim(),
      trackIds: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      smart: null,
    };
    await putPlaylist(playlist);
    set({ playlists: [playlist, ...get().playlists] });
    return id;
  },

  updatePlaylist: async (id, patch) => {
    const current = get().playlists.find((p) => p.id === id);
    if (!current || current.smart) return;
    const next = { ...current, ...patch, updatedAt: Date.now() };
    await putPlaylist(next);
    set({ playlists: get().playlists.map((p) => (p.id === id ? next : p)) });
  },

  deletePlaylist: async (id) => {
    const current = get().playlists.find((p) => p.id === id);
    if (!current || current.smart) return;
    await deletePlaylistRecord(id);
    set({ playlists: get().playlists.filter((p) => p.id !== id) });
  },

  addToPlaylist: async (playlistId, trackId) => {
    const current = get().playlists.find((p) => p.id === playlistId);
    if (!current || current.smart) return;
    if (current.trackIds.includes(trackId)) {
      set({ toast: "Ya está en esta playlist" });
      return;
    }
    const next = { ...current, trackIds: [...current.trackIds, trackId], updatedAt: Date.now() };
    await putPlaylist(next);
    set({
      playlists: get().playlists.map((p) => (p.id === playlistId ? next : p)),
      toast: `Añadida a ${current.name}`,
    });
  },

  removeFromPlaylist: async (playlistId, trackId) => {
    const current = get().playlists.find((p) => p.id === playlistId);
    if (!current || current.smart) return;
    const next = { ...current, trackIds: current.trackIds.filter((id) => id !== trackId), updatedAt: Date.now() };
    await putPlaylist(next);
    set({ playlists: get().playlists.map((p) => (p.id === playlistId ? next : p)) });
  },

  reorderPlaylist: async (playlistId, from, to) => {
    const current = get().playlists.find((p) => p.id === playlistId);
    if (!current || current.smart) return;
    const trackIds = [...current.trackIds];
    const [item] = trackIds.splice(from, 1);
    if (!item) return;
    trackIds.splice(to, 0, item);
    const next = { ...current, trackIds, updatedAt: Date.now() };
    await putPlaylist(next);
    set({ playlists: get().playlists.map((p) => (p.id === playlistId ? next : p)) });
  },

  deleteFromLibrary: async (id) => {
    await deleteTrackRecord(id);
    await deleteAudioFile(id);
    revokeCoverUrl(id);
    const tracks = get().tracks.filter((t) => t.id !== id);
    const playlists = get().playlists.map((p) =>
      p.smart ? p : { ...p, trackIds: p.trackIds.filter((tid) => tid !== id) },
    );
    for (const playlist of playlists) {
      if (!playlist.smart) await putPlaylist(playlist);
    }
    const queue = get().queue.filter((qid) => qid !== id);
    const { index } = get();
    let { currentId, isPlaying } = get();
    if (currentId === id) {
      audioEngine.pause();
      if (queue.length === 0) {
        currentId = null;
      } else {
        currentId = queue[Math.min(index, queue.length - 1)] ?? null;
      }
      isPlaying = false;
      if (currentId) await get().playTrack(currentId, queue);
    }
    set({ tracks, playlists, queue, currentId, isPlaying, toast: "Eliminada de la biblioteca" });
  },

  setLyrics: async (id, lyrics) => {
    const track = get().tracks.find((t) => t.id === id);
    if (!track) return;
    const next = { ...track, lyrics };
    await putTrack(next);
    set({ tracks: get().tracks.map((t) => (t.id === id ? next : t)) });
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

  setFilter: (filter) => set({ filter }),
  setSort: (sort) => set({ sort }),
  openPlayer: () => set({ showPlayer: true }),
  closePlayer: () => set({ showPlayer: false }),
  setShowQueue: (open) => set({ showQueue: open }),
  setShowEq: (open) => set({ showEq: open }),
  setShowLyrics: (open) => set({ showLyrics: open }),
  setShowInfo: (open, trackId) =>
    set({ showInfo: open, infoTrackId: open ? (trackId ?? get().infoTrackId ?? get().currentId) : null }),
  setShowSleep: (open) => set({ showSleep: open }),
  setContext: (context) => set({ context }),
  setPlaylistPickerFor: (id) => set({ playlistPickerFor: id }),
  clearToast: () => set({ toast: null, error: null }),
  shareTrack: async (id) => {
    const track = get().tracks.find((t) => t.id === id);
    if (!track) return;
    const text = `${track.title} — ${track.artist}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: track.title, text: `${text} · SHINE Music` });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        set({ toast: "Copiado al portapapeles" });
      }
    } catch {
      // user cancelled share
    }
  },
}));

export function selectTrack(id: string | null): Track | undefined {
  return useLibraryStore.getState().tracks.find((t) => t.id === id);
}

export function tracksForSmart(kind: SmartPlaylistKind): Track[] {
  const { tracks } = useLibraryStore.getState();
  const ids = smartTrackIds(kind, tracks);
  return ids.map((id) => tracks.find((t) => t.id === id)).filter((t): t is Track => Boolean(t));
}

export { albumKey, artistKey, smartTrackIds };
