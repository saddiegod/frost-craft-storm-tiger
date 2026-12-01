import type { Track } from "./types";

export type Session = { id: string; title: string; reason: string; tracks: Track[] };

export function suggestSessions(tracks: Track[]): Session[] {
  const suggestions: Session[] = [];
  const types = [
    { key: "artist", label: "Mismo artista" },
    { key: "genre", label: "Género compartido" },
    { key: "album", label: "Del mismo álbum" },
  ] as const;
  for (const { key, label } of types) {
    const groups = new Map<string, Session>();
    for (const track of tracks) {
      const title = track[key]?.trim();
      if (!title || /desconocid|sin género|^unknown$|^other$/i.test(title)) continue;
      const id = key + ":" + title.toLocaleLowerCase("es") + (key === "album" ? ":" + track.artist : "");
      const group = groups.get(id) ?? { id, title, reason: label, tracks: [] };
      group.tracks.push(track);
      groups.set(id, group);
    }
    const best = [...groups.values()]
      .filter((group) => group.tracks.length >= 2)
      .sort((a, b) => b.tracks.length - a.tracks.length);
    for (const group of best) {
      if (suggestions.filter((s) => s.id.startsWith(key + ":")).length >= 2) break;
      if (!suggestions.some((s) => sameTracks(s.tracks, group.tracks))) suggestions.push(group);
    }
  }
  const unheard = tracks.filter((t) => !t.playCount);
  if (unheard.length >= 2 && !suggestions.some((s) => sameTracks(s.tracks, unheard))) {
    suggestions.push({ id: "unheard", title: "Primera escucha", reason: "Canciones sin reproducir", tracks: unheard });
  }
  return suggestions;
}

function sameTracks(a: Track[], b: Track[]) {
  if (a.length !== b.length) return false;
  const ids = new Set(a.map((track) => track.id));
  return b.every((track) => ids.has(track.id));
}

export function fitSession(tracks: Track[], minutes: number | null): Track[] {
  if (minutes === null) return tracks;
  let remaining = minutes * 60;
  return tracks.filter((track) => {
    if (!(track.duration > 0 && track.duration <= remaining)) return false;
    remaining -= track.duration;
    return true;
  });
}
