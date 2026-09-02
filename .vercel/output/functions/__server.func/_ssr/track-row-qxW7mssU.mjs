import { c as cn, d as formatTime, g as useLibraryStore } from "./library-store-BoDYsgr2.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { t as CoverArt } from "./cover-art-BizbBYiL.mjs";
import { b as Ellipsis, m as Pause, p as Play, y as Heart } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/track-row-qxW7mssU.js
var import_jsx_runtime = require_jsx_runtime();
function TrackRow({ track, queue, subtitle, index, showAlbum }) {
	const currentId = useLibraryStore((s) => s.currentId);
	const isPlaying = useLibraryStore((s) => s.isPlaying);
	const playTrack = useLibraryStore((s) => s.playTrack);
	const togglePlay = useLibraryStore((s) => s.togglePlay);
	const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
	const setContext = useLibraryStore((s) => s.setContext);
	const active = currentId === track.id;
	const onPlay = () => {
		if (active) togglePlay();
		else playTrack(track.id, queue);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("group flex items-center gap-3 rounded-lg px-2 py-2 -mx-2 transition-colors duration-150", active ? "bg-elevated" : "hover:bg-elevated/70"),
		onContextMenu: (event) => {
			event.preventDefault();
			setContext({
				type: "track",
				id: track.id
			});
		},
		onTouchStart: (event) => {
			const target = event.currentTarget;
			const timer = window.setTimeout(() => setContext({
				type: "track",
				id: track.id
			}), 480);
			const cancel = () => {
				window.clearTimeout(timer);
				target.removeEventListener("touchend", cancel);
				target.removeEventListener("touchmove", cancel);
			};
			target.addEventListener("touchend", cancel);
			target.addEventListener("touchmove", cancel);
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onPlay,
				className: "relative shrink-0 pressable",
				children: [typeof index === "number" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "grid size-10 place-items-center text-sm tabular-nums text-muted",
					children: index
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverArt, {
					track,
					size: "xs",
					rounded: "rounded-sm"
				}), active ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute inset-0 grid place-items-center rounded-sm bg-black/35 text-fg",
					children: isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "size-3.5 fill-current" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-3.5 fill-current ml-0.5" })
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "min-w-0 flex-1 text-left",
				onClick: onPlay,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: cn("truncate text-[15px] leading-tight", active ? "text-accent" : "text-fg"),
					children: track.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-0.5 truncate text-xs text-muted",
					children: subtitle ?? (showAlbum ? `${track.artist} · ${track.album}` : track.artist)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "hidden shrink-0 text-xs tabular-nums text-faint sm:block",
				children: formatTime(track.duration)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: cn("grid size-11 place-items-center rounded-full", track.favorite ? "text-heart" : "hidden text-faint md:grid md:opacity-0 md:group-hover:opacity-100"),
				"aria-label": track.favorite ? "Quitar de favoritos" : "Favorito",
				onClick: () => void toggleFavorite(track.id),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: cn("size-4", track.favorite && "fill-current") })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "grid size-11 place-items-center rounded-full text-muted",
				"aria-label": "Más opciones",
				onClick: () => setContext({
					type: "track",
					id: track.id
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, { className: "size-5" })
			})
		]
	});
}
//#endregion
export { TrackRow as t };
