import { ensureSmartPlaylists, smartTrackIds } from "./smart-playlists";
import { loopTarget, readWaveform, type Loop } from "@/lib/music/timeline";
import { create } from "zustand";
import { audioEngine } from "@/lib/music/audio-engine";
import {
  deletePlaylistRecord,
  deleteTrackRecord,
  getAllPlaylists,
  getAllTracks,
  getAudio,
  kvGet,
  putAudio,
  putCover,
  putPlaylist,
  putTrack,
  defaultSession,
  defaultSettings,
} from "@/lib/music/db";
import { revokeCoverUrl } from "@/lib/music/covers";
import { parseTrackFile } from "@/lib/music/metadata";
import {
  albumKey,
  artistKey,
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
import { applyMedia, createPlaybackActions, persistSoon, playbackRequests } from "./playback";
import { createQueueActions } from "./queue-actions";

type ContextTarget = { type: "track"; id: string } | { type: "playlist"; id: string } | null;

export type LibraryState = {
  loop: Loop | null;
  setCrossfade: (seconds: number) => void;
  setLoop: (loop: Loop | null) => void;
  setSpeed: (speed: number) => void;
  saveMarkers: (id: string, markers: number[]) => Promise<void>;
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
  importFiles: (files: FileList | File[]) => Promise<string[]>;
  playTrack: (id: string, queue?: string[], options?: { repeat?: RepeatMode; index?: number; fade?: number }) => Promise<void>;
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
  createPlaylist: (name: string, description?: string, trackIds?: string[]) => Promise<string>;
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

export function useLibrary() {
  return useLibraryStore();
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  ...createPlaybackActions(set, get),
  loop: null,
  ...createQueueActions(set, get),
  saveMarkers: async (id, markers) => {
    const track = get().tracks.find((entry) => entry.id === id);
    if (!track) return;
    const next = { ...track, markers };
    await putTrack(next);
    set({ tracks: get().tracks.map((entry) => entry.id === id ? next : entry) });
  },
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
        const loop = get().isPlaying ? loopTarget(get().loop, current) : undefined;
        set({ currentTime: current, duration });
        const { sleepUntil, sleepEndOfTrack, isPlaying } = get();
        if (sleepUntil && Date.now() >= sleepUntil && isPlaying) {
          audioEngine.pause();
          set({ isPlaying: false, sleepUntil: null, sleepEndOfTrack: false, toast: "Temporizador: reproducción detenida" });
          return;
        }
        if (loop !== undefined && !sleepEndOfTrack) get().seek(loop);
        const state = get();
        const seconds = state.settings.crossfade ?? 0;
        const nextIndex = state.index + 1 < state.queue.length ? state.index + 1 : state.repeat === "all" ? 0 : -1;
        const nextId = state.queue[nextIndex];
        const remaining = (duration - current) / (state.settings.speed ?? 1);
        if (seconds && state.isPlaying && !state.loop && !sleepEndOfTrack && state.repeat !== "one" &&
            nextId && nextId !== state.currentId && remaining > .15 && remaining <= seconds &&
            audioEngine.hasGraph() && !playbackRequests.fading && playbackRequests.attemptedFadeFor !== playbackRequests.current) {
          playbackRequests.fading = true;
          playbackRequests.attemptedFadeFor = playbackRequests.current + 1;
          void state.playTrack(nextId, state.queue, { index: nextIndex, fade: seconds }).finally(() => { playbackRequests.fading = false; });
        }
        if (sleepEndOfTrack && duration > 0 && duration - current < 0.35 && isPlaying) {
          // ended handler will pause via sleep flag
        }
      },
      onEnded: () => {
        set({ isPlaying: false });
        applyMedia(get);
        const { sleepEndOfTrack, repeat, loop } = get();
        if (sleepEndOfTrack) {
          audioEngine.pause();
          set({ isPlaying: false, sleepEndOfTrack: false, toast: "Temporizador: fin de la canción" });
          return;
        }
        if (loop?.end != null) { get().seek(loop.start); void audioEngine.play(); return; }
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
      const request = playbackRequests.current;
      const blob = await getAudio(restored.currentId);
      if (request !== playbackRequests.current) return;
      if (blob) audioEngine.load(blob, restored.position);
      audioEngine.setSpeed(nextSettings.speed ?? 1);

      applyMedia(get);
    }
    } catch {
      set({ hydrated: true, toast: "No se pudo restaurar la sesión anterior" });
    }
  },

  importFiles: async (files) => {
    if (get().importing) return [];
    const list = [...files].filter((file) => {
      const isAudioType = typeof file.type === "string" && file.type.startsWith("audio/");
      const isSupportedExt = /\.(mp3|m4a|aac|flac|wav|ogg|opus|aiff|aif)$/i.test(file.name || "");
      return isAudioType || isSupportedExt;
    });

    if (list.length === 0) {
      set({ toast: "No se encontraron archivos de audio" });
      return [];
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
          waveform: await readWaveform(file, meta.duration),
          source: "import",
        };
        await putAudio(id, file);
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
    return added.map((track) => track.id);
  },

  toggleFavorite: async (id) => {
    const track = get().tracks.find((t) => t.id === id);
    if (!track) return;
    const next = { ...track, favorite: !track.favorite };
    navigator.vibrate?.(12);
    await putTrack(next);
    set({
      tracks: get().tracks.map((t) => (t.id === id ? next : t)),
      toast: next.favorite ? "Añadida a Favoritos" : "Quitada de Favoritos",
    });
  },

  createPlaylist: async (name, description = "", trackIds = []) => {
    const id = uniqueId("pl");
    const playlist: Playlist = {
      id,
      name: name.trim() || "Nueva playlist",
      description: description.trim(),
      trackIds: [...new Set(trackIds)].filter((id) => get().tracks.some((track) => track.id === id)),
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
        await navigator.share({ title: track.title, text: `${text} · SHINE` });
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
