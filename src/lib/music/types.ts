export const AUDIO_EXTENSIONS = [
  "mp3",
  "m4a",
  "aac",
  "flac",
  "wav",
  "ogg",
  "opus",
  "aiff",
  "aif",
] as const;

export type AudioFormat = (typeof AUDIO_EXTENSIONS)[number] | "unknown";

export type RepeatMode = "off" | "all" | "one";

export type LibraryFilter =
  | "songs"
  | "artists"
  | "albums"
  | "genres"
  | "folders"
  | "downloads";

export type LibrarySort =
  | "title"
  | "artist"
  | "album"
  | "added"
  | "plays"
  | "duration";

export type EqPresetId =
  | "flat"
  | "bass"
  | "treble"
  | "vocal"
  | "rock"
  | "electronic"
  | "classical";

export type SmartPlaylistKind =
  | "favorites"
  | "recent-added"
  | "most-played"
  | "recent-played"
  | "forgotten"
  | `genre:${string}`
  | `year:${number}`;

export type TrackSource = "import" | "demo";

export type Track = {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  year: number | null;
  duration: number;
  trackNumber: number | null;
  format: AudioFormat;
  mimeType: string;
  size: number;
  folder: string;
  fileName: string;
  addedAt: number;
  playCount: number;
  lastPlayedAt: number | null;
  favorite: boolean;
  hasCover: boolean;
  lyrics: string | null;
  waveform?: number[];
  markers?: number[];
  source: TrackSource;
};

export type Playlist = {
  id: string;
  name: string;
  description: string;
  trackIds: string[];
  createdAt: number;
  updatedAt: number;
  smart: SmartPlaylistKind | null;
};

export type PlaybackSession = {
  currentId: string | null;
  queue: string[];
  index: number;
  position: number;
  shuffle: boolean;
  repeat: RepeatMode;
  volume: number;
};

export type AppSettings = {
  radio?: boolean;
  eqPreset: EqPresetId;
  eqGains: number[];
  accent: string;
  reduceMotion: boolean;
  speed?: number;
  crossfade?: number;
};

export type AlbumGroup = {
  id: string;
  title: string;
  artist: string;
  year: number | null;
  trackIds: string[];
  duration: number;
  coverTrackId: string | null;
};

export type ArtistGroup = {
  id: string;
  name: string;
  trackIds: string[];
  albumIds: string[];
  playCount: number;
  coverTrackId: string | null;
};

export const EQ_BANDS = [60, 170, 350, 1000, 3500, 8000, 14000] as const;

export const EQ_PRESETS: Record<EqPresetId, { label: string; gains: number[] }> = {
  flat: { label: "Flat", gains: [0, 0, 0, 0, 0, 0, 0] },
  bass: { label: "Bass Boost", gains: [7, 5, 2, 0, -1, 0, 0] },
  treble: { label: "Treble", gains: [-1, 0, 0, 1, 3, 6, 7] },
  vocal: { label: "Vocal", gains: [-3, -1, 1, 5, 4, 1, -1] },
  rock: { label: "Rock", gains: [5, 3, -1, 1, 3, 4, 5] },
  electronic: { label: "Electronic", gains: [6, 4, 0, -2, 1, 4, 6] },
  classical: { label: "Classical", gains: [3, 2, 0, 0, 2, 4, 5] },
};

export const SLEEP_OPTIONS = [5, 10, 15, 30, 45, 60] as const;

export function albumKey(artist: string, album: string): string {
  return `album:${artist.trim().toLowerCase()}::${album.trim().toLowerCase()}`;
}

export function artistKey(artist: string): string {
  return `artist:${artist.trim().toLowerCase()}`;
}

export function formatFromName(name: string, mime = ""): AudioFormat {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if ((AUDIO_EXTENSIONS as readonly string[]).includes(ext)) {
    return ext as AudioFormat;
  }
  if (mime.includes("mpeg")) return "mp3";
  if (mime.includes("mp4") || mime.includes("m4a") || mime.includes("aac")) {
    return "m4a";
  }
  if (mime.includes("flac")) return "flac";
  if (mime.includes("wav")) return "wav";
  if (mime.includes("ogg")) return "ogg";
  return "unknown";
}
