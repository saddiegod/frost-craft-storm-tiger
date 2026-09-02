import { c as cn } from "./library-store-BoDYsgr2.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { t as Drawer } from "../_libs/vaul.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sheet-0KQEQP8n.js
var import_jsx_runtime = require_jsx_runtime();
function Sheet({ open, onOpenChange, title, children, nested }) {
	const Root = nested ? Drawer.NestedRoot : Drawer.Root;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Root, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Drawer.Portal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Drawer.Overlay, { className: "fixed inset-0 bg-black/60 z-50" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Drawer.Content, {
			className: cn("fixed bottom-0 left-0 right-0 z-50 mx-auto flex max-h-[88dvh] flex-col rounded-t-xl bg-surface outline-none", "md:max-w-[390px]"),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-auto mt-3 mb-2 h-1 w-10 rounded-full bg-fg/15" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Drawer.Title, {
					className: "px-5 pb-3 font-display text-xl text-fg",
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-y-auto px-5 pb-[max(24px,env(safe-area-inset-bottom))]",
					children
				})
			]
		})] })
	});
}
//#endregion
export { Sheet as t };
