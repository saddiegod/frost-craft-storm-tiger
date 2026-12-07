import { formatFromName, type AudioFormat } from "./types";

export type ParsedMetadata = {
  title: string;
  artist: string;
  album: string;
  genre: string;
  year: number | null;
  duration: number;
  trackNumber: number | null;
  format: AudioFormat;
  mimeType: string;
  cover: Blob | null;
};

function stripExt(name: string): string {
  return name.replace(/\.[^/.]+$/, "").trim();
}

function fromFileName(name: string): { title: string; artist: string } {
  const base = stripExt(name);
  const parts = base.split(" - ");
  if (parts.length >= 2) {
    return { artist: parts[0]!.trim(), title: parts.slice(1).join(" - ").trim() };
  }
  return { title: base || "Sin título", artist: "Artista desconocido" };
}

function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return Math.round(value);
  if (typeof value === "string") {
    const match = value.match(/\d+/);
    if (match) return Number(match[0]);
  }
  if (Array.isArray(value) && value.length > 0) return asNumber(value[0]);
  return null;
}

function firstString(value: unknown, fallback: string): string {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (Array.isArray(value) && typeof value[0] === "string" && value[0].trim()) {
    return value[0].trim();
  }
  return fallback;
}

function readDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    const audio = document.createElement("audio");
    audio.preload = "metadata";
    const url = URL.createObjectURL(file);
    const finish = (value: number) => {
      clearTimeout(timeout);
      audio.onloadedmetadata = null;
      audio.onerror = null;
      URL.revokeObjectURL(url);
      audio.src = "";
      resolve(Number.isFinite(value) ? value : 0);
    };
    audio.onloadedmetadata = () => finish(audio.duration);
    audio.onerror = () => finish(0);
    const timeout = window.setTimeout(() => finish(audio.duration || 0), 4000);
    audio.src = url;
  });
}

export async function parseTrackFile(file: File): Promise<ParsedMetadata> {
  const named = fromFileName(file.name);
  const format = formatFromName(file.name, file.type);
  const mimeType = file.type || "audio/mpeg";
  const fallback: ParsedMetadata = {
    title: named.title,
    artist: named.artist,
    album: "Álbum desconocido",
    genre: "",
    year: null,
    duration: 0,
    trackNumber: null,
    format,
    mimeType,
    cover: null,
  };

  try {
    const { parseBlob } = await import("music-metadata");
    const parsed = await parseBlob(file);
    const tags = parsed.common;
    const picture = tags.picture?.[0];
    let cover: Blob | null = null;
    if (picture?.data) {
      const bytes = picture.data instanceof Uint8Array ? picture.data : new Uint8Array(picture.data);
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      cover = new Blob([copy], { type: picture.format || "image/jpeg" });
    }
    const duration = parsed.format.duration || (await readDuration(file));
    return {
      title: firstString(tags.title, named.title),
      artist: firstString(tags.artist ?? tags.albumartist, named.artist),
      album: firstString(tags.album, "Álbum desconocido"),
      genre: firstString(tags.genre, ""),
      year: asNumber(tags.year),
      duration: Number.isFinite(duration) ? duration : 0,
      trackNumber: asNumber(tags.track?.no),
      format,
      mimeType,
      cover,
    };
  } catch (error) {
    console.warn(`SHINE: No se pudieron leer metadatos de ${file.name}. Usando fallback.`, error);
    fallback.duration = await readDuration(file);
    return fallback;
  }
}

export function canPlayFormat(format: AudioFormat): boolean {
  if (typeof document === "undefined") return true;
  const audio = document.createElement("audio");
  const map: Record<string, string> = {
    mp3: "audio/mpeg",
    m4a: "audio/mp4",
    aac: "audio/aac",
    wav: "audio/wav",
    flac: "audio/flac",
    ogg: 'audio/ogg; codecs="vorbis"',
    opus: 'audio/ogg; codecs="opus"',
    aiff: "audio/aiff",
    aif: "audio/aiff",
    unknown: "audio/mpeg",
  };
  const type = map[format] ?? "audio/mpeg";
  const support = audio.canPlayType(type);
  return support === "probably" || support === "maybe" || format === "mp3" || format === "m4a" || format === "wav";
}
