import type { AlbumGroup, ArtistGroup, LibrarySort, Track } from "./types";
import { albumKey, artistKey } from "./types";

export function sortTracks(tracks: Track[], sort: LibrarySort): Track[] {
  const copy = [...tracks];
  copy.sort((a, b) => {
    switch (sort) {
      case "artist":
        return a.artist.localeCompare(b.artist, "es") || a.title.localeCompare(b.title, "es");
      case "album":
        return a.album.localeCompare(b.album, "es") || (a.trackNumber ?? 999) - (b.trackNumber ?? 999);
      case "added":
        return b.addedAt - a.addedAt;
      case "plays":
        return b.playCount - a.playCount;
      case "duration":
        return b.duration - a.duration;
      default:
        return a.title.localeCompare(b.title, "es");
    }
  });
  return copy;
}

export function groupAlbums(tracks: Track[]): AlbumGroup[] {
  const map = new Map<string, AlbumGroup>();
  for (const track of tracks) {
    const id = albumKey(track.artist, track.album);
    const existing = map.get(id);
    if (existing) {
      existing.trackIds.push(track.id);
      existing.duration += track.duration;
      if (!existing.coverTrackId && track.hasCover) existing.coverTrackId = track.id;
      if (track.year && !existing.year) existing.year = track.year;
    } else {
      map.set(id, {
        id,
        title: track.album,
        artist: track.artist,
        year: track.year,
        trackIds: [track.id],
        duration: track.duration,
        coverTrackId: track.hasCover ? track.id : track.id,
      });
    }
  }
  return [...map.values()].sort((a, b) => a.title.localeCompare(b.title, "es"));
}

export function groupArtists(tracks: Track[]): ArtistGroup[] {
  const albums = groupAlbums(tracks);
  const map = new Map<string, ArtistGroup>();
  for (const track of tracks) {
    const id = artistKey(track.artist);
    const existing = map.get(id);
    if (existing) {
      existing.trackIds.push(track.id);
      existing.playCount += track.playCount;
      if (!existing.coverTrackId) existing.coverTrackId = track.hasCover ? track.id : track.id;
    } else {
      map.set(id, {
        id,
        name: track.artist,
        trackIds: [track.id],
        albumIds: [],
        playCount: track.playCount,
        coverTrackId: track.hasCover ? track.id : track.id,
      });
    }
  }
  for (const album of albums) {
    const id = artistKey(album.artist);
    const artist = map.get(id);
    if (artist && !artist.albumIds.includes(album.id)) artist.albumIds.push(album.id);
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, "es"));
}

export function groupGenres(tracks: Track[]): { name: string; trackIds: string[] }[] {
  const map = new Map<string, string[]>();
  for (const track of tracks) {
    const name = track.genre.trim() || "Sin género";
    const list = map.get(name) ?? [];
    list.push(track.id);
    map.set(name, list);
  }
  return [...map.entries()]
    .map(([name, trackIds]) => ({ name, trackIds }))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

export function groupFolders(tracks: Track[]): { name: string; trackIds: string[] }[] {
  const map = new Map<string, string[]>();
  for (const track of tracks) {
    const name = track.folder.trim() || "Importados";
    const list = map.get(name) ?? [];
    list.push(track.id);
    map.set(name, list);
  }
  return [...map.entries()]
    .map(([name, trackIds]) => ({ name, trackIds }))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

export function recommend(tracks: Track[], limit = 8): Track[] {
  if (tracks.length === 0) return [];
  const scored = tracks.map((track) => {
    const recency = track.lastPlayedAt ? Math.max(0, 1 - (Date.now() - track.lastPlayedAt) / (1000 * 60 * 60 * 24 * 14)) : 0;
    const fav = track.favorite ? 2.5 : 0;
    const plays = Math.log10(track.playCount + 1);
    return { track, score: recency * 2 + fav + plays };
  });
  scored.sort((a, b) => b.score - a.score);
  const top = scored.filter((s) => s.score > 0).map((s) => s.track);
  return (top.length > 0 ? top : sortTracks(tracks, "added")).slice(0, limit);
}

export function matchesQuery(track: Track, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    track.title.toLowerCase().includes(q) ||
    track.artist.toLowerCase().includes(q) ||
    track.album.toLowerCase().includes(q) ||
    track.genre.toLowerCase().includes(q)
  );
}
