import { g as useLibraryStore } from "./library-store-De03qNHb.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { t as CoverArt } from "./cover-art-CfiZyUfk.mjs";
import { v as Link } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/album-card-ihCdBhvF.js
var import_jsx_runtime = require_jsx_runtime();
function AlbumCard({ album }) {
	const tracks = useLibraryStore((s) => s.tracks);
	const coverTrack = tracks.find((t) => t.id === album.coverTrackId) ?? tracks.find((t) => album.trackIds.includes(t.id));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/album/$id",
		params: { id: encodeURIComponent(album.id) },
		className: "w-[8.5rem] shrink-0 pressable",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverArt, {
				track: coverTrack,
				size: "lg",
				rounded: "rounded-md",
				className: "w-[8.5rem] h-[8.5rem]"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 truncate text-sm text-fg",
				children: album.title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "truncate text-xs text-muted",
				children: album.artist
			})
		]
	});
}
//#endregion
export { AlbumCard as t };
