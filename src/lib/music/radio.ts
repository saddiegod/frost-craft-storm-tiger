import type { Track } from "./types.ts";

function compatibleName(a: string, b: string) {
  return a === b && Boolean(a.trim()) && !/desconocid|sin género/i.test(a);
}

export function radioPicks(tracks: Track[], seed?: Track, excluded: readonly string[] = [], count = 4): Track[] {
  const avoid = new Set(excluded);
  const pool = tracks.filter((track) => !avoid.has(track.id) && (tracks.length === 1 || track.id !== seed?.id));
  const now = Date.now();
  return pool.map((track) => {
    const recent = track.lastPlayedAt ? Math.max(0, 1 - (now - track.lastPlayedAt) / 3_600_000) : 0;
    const score = (seed && compatibleName(seed.genre, track.genre) ? 7 : 0)
      + (seed && compatibleName(seed.artist, track.artist) ? 6 : 0)
      + (seed && compatibleName(seed.album, track.album) ? 3 : 0)
      + (track.favorite ? 2 : 0) + Math.min(2, Math.log1p(track.playCount) / 2)
      - recent * 18;
    return { track, score };
  }).sort((a, b) => b.score - a.score || (a.track.lastPlayedAt ?? 0) - (b.track.lastPlayedAt ?? 0)
    || a.track.id.localeCompare(b.track.id)).slice(0, count).map(({ track }) => track);
}
