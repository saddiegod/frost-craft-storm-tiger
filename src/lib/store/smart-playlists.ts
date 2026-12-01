import type { Playlist, SmartPlaylistKind, Track } from "../music/types.ts";

const SMART: Array<{ id: string; name: string; description: string; kind: SmartPlaylistKind }> = [
  { id: "smart_favorites", name: "Favoritos", description: "Canciones que marcaste con corazón.", kind: "favorites" },
  { id: "smart_recent_added", name: "Añadidas recientemente", description: "Lo último que importaste.", kind: "recent-added" },
  { id: "smart_most_played", name: "Más reproducidas", description: "Las que más has escuchado.", kind: "most-played" },
  { id: "smart_recent_played", name: "Reproducidas recientemente", description: "Tu historial cercano.", kind: "recent-played" },
  { id: "smart_forgotten", name: "Olvidadas", description: "Canciones que llevas tiempo sin escuchar.", kind: "forgotten" },
];

export function smartTrackIds(kind: SmartPlaylistKind, tracks: Track[]): string[] {
  if (kind.startsWith("genre:")) return tracks.filter((t) => t.genre === kind.slice(6)).map((t) => t.id);
  if (kind.startsWith("year:")) return tracks.filter((t) => t.year === Number(kind.slice(5))).map((t) => t.id);
  switch (kind) {
    case "forgotten":
      return tracks.filter((t) => t.lastPlayedAt && Date.now() - t.lastPlayedAt > 30 * 86400_000)
        .sort((a, b) => (a.lastPlayedAt ?? 0) - (b.lastPlayedAt ?? 0)).slice(0, 40).map((t) => t.id);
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

export function ensureSmartPlaylists(existing: Playlist[]): Playlist[] {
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


export function categorizedPlaylists(tracks: Track[]): Playlist[] {
  const kinds = new Set<SmartPlaylistKind>();
  for (const track of tracks) {
    if (track.genre && !/desconocid|sin género/i.test(track.genre)) kinds.add(`genre:${track.genre}`);
    if (track.year) kinds.add(`year:${track.year}`);
  }
  return [...kinds].map((kind) => ({
    id: "smart_dynamic_" + encodeURIComponent(kind),
    name: kind.slice(kind.indexOf(":") + 1),
    description: kind.startsWith("genre:") ? "Agrupadas por género." : "Agrupadas por año.",
    trackIds: [], createdAt: 0, updatedAt: 0, smart: kind,
  }));
}
