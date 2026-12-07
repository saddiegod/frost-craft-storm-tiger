import type { AppSettings, PlaybackSession, Playlist, Track } from "./types";
import { EQ_PRESETS } from "./types";

const DB_NAME = "shine-music";
const DB_VERSION = 1;

type StoreName = "tracks" | "audio" | "covers" | "playlists" | "kv";

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("IndexedDB no está disponible"));
  }
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("tracks")) {
          db.createObjectStore("tracks", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("audio")) {
          db.createObjectStore("audio");
        }
        if (!db.objectStoreNames.contains("covers")) {
          db.createObjectStore("covers");
        }
        if (!db.objectStoreNames.contains("playlists")) {
          db.createObjectStore("playlists", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("kv")) {
          db.createObjectStore("kv");
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error("No se pudo abrir la base local"));
    });
  }
  return dbPromise;
}

function tx<T>(
  store: StoreName,
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T> | void,
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(store, mode);
        const objectStore = transaction.objectStore(store);
        const request = run(objectStore);
        transaction.oncomplete = () => {
          resolve((request ? request.result : undefined) as T);
        };
        transaction.onerror = () => {
          reject(transaction.error ?? new Error("Error de almacenamiento"));
        };
        if (request) {
          request.onerror = () => reject(request.error ?? new Error("Error de almacenamiento"));
        }
      }),
  );
}

export async function getAllTracks(): Promise<Track[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction("tracks").objectStore("tracks").getAll();
    request.onsuccess = () => resolve((request.result as Track[]) ?? []);
    request.onerror = () => reject(request.error);
  });
}

export async function putTrack(track: Track): Promise<void> {
  await tx("tracks", "readwrite", (store) => store.put(track));
}

export async function putTracks(tracks: Track[]): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction("tracks", "readwrite");
    const store = transaction.objectStore("tracks");
    for (const track of tracks) store.put(track);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

export async function deleteTrackRecord(id: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(["tracks", "audio", "covers"], "readwrite");
    transaction.objectStore("tracks").delete(id);
    transaction.objectStore("audio").delete(id);
    transaction.objectStore("covers").delete(id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

export async function putAudio(id: string, blob: Blob): Promise<void> {
  await tx("audio", "readwrite", (store) => store.put(blob, id));
}

export async function getAudio(id: string): Promise<Blob | undefined> {
  return tx("audio", "readonly", (store) => store.get(id));
}

export async function putCover(id: string, blob: Blob): Promise<void> {
  await tx("covers", "readwrite", (store) => store.put(blob, id));
}

export async function getCover(id: string): Promise<Blob | undefined> {
  return tx("covers", "readonly", (store) => store.get(id));
}

export async function getAllPlaylists(): Promise<Playlist[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction("playlists").objectStore("playlists").getAll();
    request.onsuccess = () => resolve((request.result as Playlist[]) ?? []);
    request.onerror = () => reject(request.error);
  });
}

export async function putPlaylist(playlist: Playlist): Promise<void> {
  await tx("playlists", "readwrite", (store) => store.put(playlist));
}

export async function deletePlaylistRecord(id: string): Promise<void> {
  await tx("playlists", "readwrite", (store) => store.delete(id));
}

export async function kvGet<T>(key: string): Promise<T | undefined> {
  return tx("kv", "readonly", (store) => store.get(key));
}

export async function kvSet<T>(key: string, value: T): Promise<void> {
  await tx("kv", "readwrite", (store) => store.put(value, key));
}

export const defaultSettings = (): AppSettings => ({
  eqPreset: "flat",
  eqGains: [...EQ_PRESETS.flat.gains],
  accent: "moon",
  reduceMotion: false,
});

export const defaultSession = (): PlaybackSession => ({
  currentId: null,
  queue: [],
  index: 0,
  position: 0,
  shuffle: false,
  repeat: "off",
  volume: 0.9,
});

export type LocalVideo = { id: string; name: string; size: number; addedAt: number; title?: string; thumbnail?: string; duration?: number; position?: number; viewedAt?: number };

const VIDEO_INDEX = "video-library";

export async function listVideos(): Promise<LocalVideo[]> {
  return (await kvGet<LocalVideo[]>(VIDEO_INDEX)) ?? [];
}

export async function changeVideo(video: LocalVideo, file?: Blob): Promise<LocalVideo[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["audio", "kv"], "readwrite");
    const files = transaction.objectStore("audio");
    const index = transaction.objectStore("kv");
    const read = index.get(VIDEO_INDEX);
    let videos: LocalVideo[] = [];
    read.onsuccess = () => {
      videos = (read.result as LocalVideo[] | undefined ?? []).filter((entry) => entry.id !== video.id);
      if (file) {
        videos.unshift(video);
        files.put(file, video.id);
      } else {
        files.delete(video.id);
      }
      index.put(videos, VIDEO_INDEX);
    };
    transaction.oncomplete = () => resolve(videos);
    transaction.onabort = () => reject(transaction.error ?? new Error("No se pudo guardar el video"));
  });
}

export async function saveVideoDetails(id: string, patch: Partial<LocalVideo>): Promise<LocalVideo | undefined> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("kv", "readwrite");
    const index = transaction.objectStore("kv");
    const read = index.get(VIDEO_INDEX);
    let saved: LocalVideo | undefined;
    read.onsuccess = () => {
      const videos = (read.result ?? []) as LocalVideo[];
      const at = videos.findIndex((video) => video.id === id);
      if (at < 0) return;
      saved = { ...videos[at]!, ...patch };
      videos[at] = saved;
      index.put(videos, VIDEO_INDEX);
    };
    transaction.oncomplete = () => resolve(saved);
    transaction.onabort = () => reject(transaction.error);
  });
}

export async function patchTrack(id: string, patch: Partial<Track>): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("tracks", "readwrite");
    const store = transaction.objectStore("tracks");
    const read = store.get(id);
    read.onsuccess = () => { if (read.result) store.put({ ...read.result, ...patch }); };
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error);
  });
}

export async function storeImportedTrack(track: Track, file: Blob, cover?: Blob | null): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["tracks", "audio", "covers"], "readwrite");
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error);
    transaction.objectStore("tracks").put(track);
    transaction.objectStore("audio").put(file, track.id);
    if (cover) transaction.objectStore("covers").put(cover, track.id);
  });
}
