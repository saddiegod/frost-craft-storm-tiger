import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { v as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { S as ChevronLeft } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/page-header-BMt14W36.js
var import_jsx_runtime = require_jsx_runtime();
function PageHeader({ kicker, title, action, back }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "px-5 pt-[max(20px,env(safe-area-inset-top))] pb-4",
		children: [
			back ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: back,
				className: "mb-3 inline-flex h-10 items-center gap-1 text-sm text-muted",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-4" }), "Volver"]
			}) : null,
			kicker ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] uppercase tracking-[0.2em] text-muted",
				children: kicker
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-1 flex items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-[2rem] leading-[1.1] text-fg",
					children: title
				}), action]
			})
		]
	});
}
//#endregion
export { PageHeader as t };
