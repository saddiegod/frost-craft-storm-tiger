import { a as artistKey, i as albumKey } from "./library-store-De03qNHb.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/library-DNCxQgKR.js
function sortTracks(tracks, sort) {
	const copy = [...tracks];
	copy.sort((a, b) => {
		switch (sort) {
			case "artist": return a.artist.localeCompare(b.artist, "es") || a.title.localeCompare(b.title, "es");
			case "album": return a.album.localeCompare(b.album, "es") || (a.trackNumber ?? 999) - (b.trackNumber ?? 999);
			case "added": return b.addedAt - a.addedAt;
			case "plays": return b.playCount - a.playCount;
			case "duration": return b.duration - a.duration;
			default: return a.title.localeCompare(b.title, "es");
		}
	});
	return copy;
}
function groupAlbums(tracks) {
	const map = /* @__PURE__ */ new Map();
	for (const track of tracks) {
		const id = albumKey(track.artist, track.album);
		const existing = map.get(id);
		if (existing) {
			existing.trackIds.push(track.id);
			existing.duration += track.duration;
			if (!existing.coverTrackId && track.hasCover) existing.coverTrackId = track.id;
			if (track.year && !existing.year) existing.year = track.year;
		} else map.set(id, {
			id,
			title: track.album,
			artist: track.artist,
			year: track.year,
			trackIds: [track.id],
			duration: track.duration,
			coverTrackId: track.hasCover ? track.id : track.id
		});
	}
	return [...map.values()].sort((a, b) => a.title.localeCompare(b.title, "es"));
}
function groupArtists(tracks) {
	const albums = groupAlbums(tracks);
	const map = /* @__PURE__ */ new Map();
	for (const track of tracks) {
		const id = artistKey(track.artist);
		const existing = map.get(id);
		if (existing) {
			existing.trackIds.push(track.id);
			existing.playCount += track.playCount;
			if (!existing.coverTrackId) existing.coverTrackId = track.hasCover ? track.id : track.id;
		} else map.set(id, {
			id,
			name: track.artist,
			trackIds: [track.id],
			albumIds: [],
			playCount: track.playCount,
			coverTrackId: track.hasCover ? track.id : track.id
		});
	}
	for (const album of albums) {
		const id = artistKey(album.artist);
		const artist = map.get(id);
		if (artist && !artist.albumIds.includes(album.id)) artist.albumIds.push(album.id);
	}
	return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, "es"));
}
function groupGenres(tracks) {
	const map = /* @__PURE__ */ new Map();
	for (const track of tracks) {
		const name = track.genre.trim() || "Sin género";
		const list = map.get(name) ?? [];
		list.push(track.id);
		map.set(name, list);
	}
	return [...map.entries()].map(([name, trackIds]) => ({
		name,
		trackIds
	})).sort((a, b) => a.name.localeCompare(b.name, "es"));
}
function groupFolders(tracks) {
	const map = /* @__PURE__ */ new Map();
	for (const track of tracks) {
		const name = track.folder.trim() || "Importados";
		const list = map.get(name) ?? [];
		list.push(track.id);
		map.set(name, list);
	}
	return [...map.entries()].map(([name, trackIds]) => ({
		name,
		trackIds
	})).sort((a, b) => a.name.localeCompare(b.name, "es"));
}
function recommend(tracks, limit = 8) {
	if (tracks.length === 0) return [];
	const scored = tracks.map((track) => {
		const recency = track.lastPlayedAt ? Math.max(0, 1 - (Date.now() - track.lastPlayedAt) / 12096e5) : 0;
		const fav = track.favorite ? 2.5 : 0;
		const plays = Math.log10(track.playCount + 1);
		return {
			track,
			score: recency * 2 + fav + plays
		};
	});
	scored.sort((a, b) => b.score - a.score);
	const top = scored.filter((s) => s.score > 0).map((s) => s.track);
	return (top.length > 0 ? top : sortTracks(tracks, "added")).slice(0, limit);
}
function matchesQuery(track, query) {
	const q = query.trim().toLowerCase();
	if (!q) return true;
	return track.title.toLowerCase().includes(q) || track.artist.toLowerCase().includes(q) || track.album.toLowerCase().includes(q) || track.genre.toLowerCase().includes(q);
}
//#endregion
export { matchesQuery as a, groupGenres as i, groupArtists as n, recommend as o, groupFolders as r, sortTracks as s, groupAlbums as t };
