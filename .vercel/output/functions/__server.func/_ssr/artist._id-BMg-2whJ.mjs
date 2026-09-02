import { g as useLibraryStore } from "./library-store-BoDYsgr2.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { t as CoverArt } from "./cover-art-BizbBYiL.mjs";
import { t as Button } from "./button-CocqY4x-.mjs";
import { p as Play } from "../_libs/lucide-react.mjs";
import { t as EmptyState } from "./empty-state-rDIa0wEE.mjs";
import { t as PageHeader } from "./page-header-BMt14W36.mjs";
import { t as TrackRow } from "./track-row-qxW7mssU.mjs";
import { n as groupArtists, t as groupAlbums } from "./library-CLWQwW3y.mjs";
import { t as AlbumCard } from "./album-card-Cq2MegzZ.mjs";
import { r as Route$1 } from "./router-DyEgDomS.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/artist._id-BMg-2whJ.js
var import_jsx_runtime = require_jsx_runtime();
function ArtistPage() {
	const { id } = Route$1.useParams();
	const tracks = useLibraryStore((s) => s.tracks);
	const playTrack = useLibraryStore((s) => s.playTrack);
	const decoded = decodeURIComponent(id);
	const artist = groupArtists(tracks).find((a) => a.id === decoded);
	if (!artist) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Artista",
			back: "/library"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "Artista no encontrado.",
			body: "Vuelve a la biblioteca.",
			compact: true
		})]
	});
	const list = artist.trackIds.map((tid) => tracks.find((t) => t.id === tid)).filter((t) => Boolean(t));
	const albums = groupAlbums(list);
	const top = [...list].sort((a, b) => b.playCount - a.playCount).slice(0, 5);
	const cover = list.find((t) => t.id === artist.coverTrackId) ?? list[0];
	const ids = list.map((t) => t.id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: artist.name,
			back: "/library"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverArt, {
						track: cover,
						size: "lg",
						rounded: "rounded-full"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-2xl text-fg",
							children: artist.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted",
							children: [
								list.length,
								" canciones · ",
								albums.length,
								" álbumes"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							className: "mt-3",
							onClick: () => {
								if (ids[0]) playTrack(ids[0], ids);
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-4 fill-current ml-0.5" }), "Reproducir"]
						})
					] })]
				}),
				top.some((t) => t.playCount > 0) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-3 font-display text-xl text-fg",
						children: "Más reproducidas"
					}), top.map((track) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackRow, {
						track,
						queue: top.map((t) => t.id)
					}, track.id))]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-3 font-display text-xl text-fg",
						children: "Álbumes"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "hide-scroll flex gap-3 overflow-x-auto",
						children: albums.map((album) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlbumCard, { album }, album.id))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-3 font-display text-xl text-fg",
						children: "Canciones"
					}), list.map((track) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackRow, {
						track,
						queue: ids,
						showAlbum: true
					}, track.id))]
				})
			]
		})]
	});
}
//#endregion
export { ArtistPage as component };
