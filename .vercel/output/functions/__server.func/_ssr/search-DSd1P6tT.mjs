import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { g as useLibraryStore } from "./library-store-BoDYsgr2.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { t as CoverArt } from "./cover-art-BizbBYiL.mjs";
import { v as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as EmptyState } from "./empty-state-rDIa0wEE.mjs";
import { t as PageHeader } from "./page-header-BMt14W36.mjs";
import { t as TrackRow } from "./track-row-qxW7mssU.mjs";
import { a as matchesQuery, n as groupArtists, t as groupAlbums } from "./library-CLWQwW3y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/search-DSd1P6tT.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SearchPage() {
	const tracks = useLibraryStore((s) => s.tracks);
	const playlists = useLibraryStore((s) => s.playlists);
	const [query, setQuery] = (0, import_react.useState)("");
	const q = query.trim();
	const results = (0, import_react.useMemo)(() => {
		return {
			songHits: tracks.filter((t) => matchesQuery(t, q)),
			albums: groupAlbums(tracks).filter((a) => a.title.toLowerCase().includes(q.toLowerCase()) || a.artist.toLowerCase().includes(q.toLowerCase())),
			artists: groupArtists(tracks).filter((a) => a.name.toLowerCase().includes(q.toLowerCase())),
			lists: playlists.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()) || p.description.toLowerCase().includes(q.toLowerCase())),
			genres: [...new Set(tracks.map((t) => t.genre).filter((g) => g && g.toLowerCase().includes(q.toLowerCase())))]
		};
	}, [
		tracks,
		playlists,
		q
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			kicker: "Explorar",
			title: "Buscar"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				value: query,
				onChange: (event) => setQuery(event.target.value),
				placeholder: "Canciones, artistas, álbumes, playlists",
				className: "h-12 w-full rounded-full bg-elevated px-4 text-sm text-fg outline-none shadow-[0_0_0_1px_rgb(243_241_236/0.08)]"
			}), !q ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: "Escribe para buscar.",
				body: "La búsqueda es instantánea y se queda en este dispositivo.",
				compact: true
			}) : results.songHits.length + results.albums.length + results.artists.length + results.lists.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: "Sin resultados.",
				body: `Nada coincide con “${q}”.`,
				compact: true
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 space-y-8",
				children: [
					results.songHits.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-2 font-display text-xl text-fg",
						children: "Canciones"
					}), results.songHits.slice(0, 12).map((track) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackRow, {
						track,
						queue: results.songHits.map((t) => t.id),
						showAlbum: true
					}, track.id))] }) : null,
					results.artists.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-2 font-display text-xl text-fg",
						children: "Artistas"
					}), results.artists.map((artist) => {
						const cover = tracks.find((t) => t.id === artist.coverTrackId);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/artist/$id",
							params: { id: encodeURIComponent(artist.id) },
							className: "flex items-center gap-3 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverArt, {
								track: cover,
								size: "xs",
								rounded: "rounded-full"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm text-fg",
								children: artist.name
							})]
						}, artist.id);
					})] }) : null,
					results.albums.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-2 font-display text-xl text-fg",
						children: "Álbumes"
					}), results.albums.map((album) => {
						const cover = tracks.find((t) => t.id === album.coverTrackId);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/album/$id",
							params: { id: encodeURIComponent(album.id) },
							className: "flex items-center gap-3 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverArt, {
								track: cover,
								size: "xs",
								rounded: "rounded-sm"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-sm text-fg",
								children: album.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted",
								children: album.artist
							})] })]
						}, album.id);
					})] }) : null,
					results.lists.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-2 font-display text-xl text-fg",
						children: "Playlists"
					}), results.lists.map((playlist) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/playlists/$id",
						params: { id: playlist.id },
						className: "block py-3 text-sm text-fg",
						children: playlist.name
					}, playlist.id))] }) : null,
					results.genres.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-2 font-display text-xl text-fg",
						children: "Géneros"
					}), results.genres.map((genre) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-2 text-sm text-fg",
						children: genre
					}, genre))] }) : null
				]
			})]
		})]
	});
}
//#endregion
export { SearchPage as component };
