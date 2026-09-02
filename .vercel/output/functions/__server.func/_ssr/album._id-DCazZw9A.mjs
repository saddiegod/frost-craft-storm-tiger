import { a as artistKey, d as formatTime, g as useLibraryStore } from "./library-store-BoDYsgr2.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { t as CoverArt } from "./cover-art-BizbBYiL.mjs";
import { t as Button } from "./button-CocqY4x-.mjs";
import { v as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as Shuffle, p as Play } from "../_libs/lucide-react.mjs";
import { t as EmptyState } from "./empty-state-rDIa0wEE.mjs";
import { t as PageHeader } from "./page-header-BMt14W36.mjs";
import { t as TrackRow } from "./track-row-qxW7mssU.mjs";
import { t as groupAlbums } from "./library-CLWQwW3y.mjs";
import { i as Route$2 } from "./router-DyEgDomS.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/album._id-DCazZw9A.js
var import_jsx_runtime = require_jsx_runtime();
function AlbumPage() {
	const { id } = Route$2.useParams();
	const tracks = useLibraryStore((s) => s.tracks);
	const playTrack = useLibraryStore((s) => s.playTrack);
	const decoded = decodeURIComponent(id);
	const album = groupAlbums(tracks).find((a) => a.id === decoded);
	if (!album) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Álbum",
			back: "/library"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "Álbum no encontrado.",
			body: "Vuelve a la biblioteca.",
			compact: true
		})]
	});
	const list = album.trackIds.map((tid) => tracks.find((t) => t.id === tid)).filter((t) => Boolean(t)).sort((a, b) => (a.trackNumber ?? 999) - (b.trackNumber ?? 999));
	const ids = list.map((t) => t.id);
	const cover = list.find((t) => t.hasCover) ?? list[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: album.title,
			back: "/library"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverArt, {
					track: cover,
					size: "hero",
					rounded: "rounded-lg",
					className: "mx-auto max-w-[240px]"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-5 text-center font-display text-2xl text-fg",
					children: album.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/artist/$id",
					params: { id: encodeURIComponent(artistKey(album.artist)) },
					className: "mt-1 block text-center text-sm text-muted",
					children: album.artist
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-center text-xs text-faint",
					children: [
						album.year ? `${album.year} · ` : "",
						list.length,
						" canciones · ",
						formatTime(album.duration)
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 flex justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => {
							if (ids[0]) playTrack(ids[0], ids);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-4 fill-current ml-0.5" }), "Reproducir"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "subtle",
						onClick: () => {
							const shuffled = [...ids].sort(() => Math.random() - .5);
							if (shuffled[0]) playTrack(shuffled[0], shuffled);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shuffle, { className: "size-4" }), "Aleatorio"]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: list.map((track, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackRow, {
						track,
						queue: ids,
						index: track.trackNumber ?? i + 1
					}, track.id))
				})
			]
		})]
	});
}
//#endregion
export { AlbumPage as component };
