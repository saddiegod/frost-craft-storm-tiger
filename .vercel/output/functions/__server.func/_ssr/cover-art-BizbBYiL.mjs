import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { c as cn, f as getCover, m as objectUrlForCover, s as cachedGenerativeCover } from "./library-store-BoDYsgr2.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/cover-art-BizbBYiL.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var sizes = {
	xs: "size-10",
	sm: "size-14",
	md: "size-[4.5rem]",
	lg: "size-28",
	hero: "w-full aspect-square"
};
function CoverArt({ track, size = "sm", spinning, className, rounded = "rounded-md" }) {
	const [src, setSrc] = (0, import_react.useState)(null);
	const seed = `${track?.artist ?? "luma"}::${track?.album ?? "music"}`;
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		if (!track) {
			setSrc(cachedGenerativeCover(seed));
			return;
		}
		if (!track.hasCover) {
			setSrc(cachedGenerativeCover(seed));
			return;
		}
		objectUrlForCover(track.id, () => getCover(track.id)).then((url) => {
			if (!cancelled) setSrc(url || cachedGenerativeCover(seed));
		});
		return () => {
			cancelled = true;
		};
	}, [track, seed]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("relative overflow-hidden bg-elevated shadow-[0_0_0_1px_rgb(243_241_236/0.08)]", rounded, sizes[size], spinning && "cover-spin", className),
		children: src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src,
			alt: "",
			className: "size-full object-cover outline outline-1 -outline-offset-1 outline-white/10"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "size-full bg-elevated" })
	});
}
//#endregion
export { CoverArt as t };
