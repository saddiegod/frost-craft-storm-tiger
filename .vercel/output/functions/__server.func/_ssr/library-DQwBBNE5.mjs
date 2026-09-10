import { c as cn, g as useLibraryStore } from "./library-store-De03qNHb.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { t as CoverArt } from "./cover-art-CfiZyUfk.mjs";
import { v as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as EmptyState } from "./empty-state-CeiCfJ4G.mjs";
import { t as PageHeader } from "./page-header-BMt14W36.mjs";
import { t as TrackRow } from "./track-row-DEuZHRk1.mjs";
import { i as groupGenres, n as groupArtists, r as groupFolders, s as sortTracks, t as groupAlbums } from "./library-DNCxQgKR.mjs";
import { t as AlbumCard } from "./album-card-ihCdBhvF.mjs";
import { t as ImportMusic } from "./import-music-C71q3bYS.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/library-DQwBBNE5.js
var import_jsx_runtime = require_jsx_runtime();
var FILTERS = [
	{
		id: "songs",
		label: "Canciones"
	},
	{
		id: "artists",
		label: "Artistas"
	},
	{
		id: "albums",
		label: "Álbumes"
	},
	{
		id: "genres",
		label: "Géneros"
	},
	{
		id: "folders",
		label: "Carpetas"
	},
	{
		id: "downloads",
		label: "Descargas"
	}
];
var SORTS = [
	{
		id: "title",
		label: "Nombre"
	},
	{
		id: "artist",
		label: "Artista"
	},
	{
		id: "album",
		label: "Álbum"
	},
	{
		id: "added",
		label: "Fecha añadida"
	},
	{
		id: "plays",
		label: "Más reproducidas"
	},
	{
		id: "duration",
		label: "Duración"
	}
];
function LibraryPage() {
	const tracks = useLibraryStore((s) => s.tracks);
	const filter = useLibraryStore((s) => s.filter);
	const sort = useLibraryStore((s) => s.sort);
	const setFilter = useLibraryStore((s) => s.setFilter);
	const setSort = useLibraryStore((s) => s.setSort);
	const sorted = sortTracks(tracks, sort);
	const ids = sorted.map((t) => t.id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "Biblioteca",
				title: "Tu música",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImportMusic, {
					variant: "subtle",
					label: "Añadir"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hide-scroll flex gap-2 overflow-x-auto px-5",
				children: FILTERS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setFilter(item.id),
					className: cn("h-9 shrink-0 rounded-full px-3 text-sm", filter === item.id ? "bg-accent text-accent-fg" : "bg-elevated text-muted"),
					children: item.label
				}, item.id))
			}),
			filter === "songs" || filter === "downloads" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex items-center justify-between px-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted",
					children: [tracks.length, " en este dispositivo"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-xs text-muted",
					children: ["Ordenar", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						value: sort,
						onChange: (event) => setSort(event.target.value),
						className: "ml-2 rounded-full bg-elevated px-2 py-1 text-xs text-fg outline-none",
						children: SORTS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: item.id,
							children: item.label
						}, item.id))
					})]
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 px-5",
				children: [
					tracks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
						title: "Todavía no hay canciones.",
						body: "Añade archivos MP3, M4A, AAC, FLAC o WAV para llenar esta biblioteca.",
						action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImportMusic, {}),
						compact: true
					}) : null,
					filter === "songs" || filter === "downloads" ? sorted.map((track) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackRow, {
						track,
						queue: ids,
						showAlbum: true
					}, track.id)) : null,
					filter === "albums" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-4",
						children: groupAlbums(tracks).map((album) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlbumCard, { album }, album.id))
					}) : null,
					filter === "artists" ? groupArtists(tracks).map((artist) => {
						const cover = tracks.find((t) => t.id === artist.coverTrackId);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/artist/$id",
							params: { id: encodeURIComponent(artist.id) },
							className: "flex items-center gap-3 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverArt, {
								track: cover,
								size: "sm",
								rounded: "rounded-full"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-sm text-fg",
								children: artist.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs text-muted",
								children: [
									artist.trackIds.length,
									" canciones · ",
									artist.albumIds.length,
									" álbumes"
								]
							})] })]
						}, artist.id);
					}) : null,
					filter === "genres" ? groupGenres(tracks).map((genre) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border-b border-border py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-fg",
							children: genre.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted",
							children: [genre.trackIds.length, " canciones"]
						})]
					}, genre.name)) : null,
					filter === "folders" ? groupFolders(tracks).map((folder) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border-b border-border py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-fg",
							children: folder.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted",
							children: [folder.trackIds.length, " archivos locales"]
						})]
					}, folder.name)) : null
				]
			})
		]
	});
}
//#endregion
export { LibraryPage as component };
