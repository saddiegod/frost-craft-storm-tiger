import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { c as cn, g as useLibraryStore } from "./library-store-BoDYsgr2.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { t as Button } from "./button-CocqY4x-.mjs";
import { f as Plus } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/import-music-D1lkAUM9.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ImportMusic({ label = "Añadir música", variant = "primary", className }) {
	const inputRef = (0, import_react.useRef)(null);
	const importFiles = useLibraryStore((s) => s.importFiles);
	const importing = useLibraryStore((s) => s.importing);
	const onChange = (event) => {
		const files = event.target.files;
		if (files && files.length > 0) importFiles(files);
		event.target.value = "";
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		ref: inputRef,
		type: "file",
		accept: "audio/*,.mp3,.m4a,.aac,.flac,.wav,.ogg,.opus,.aiff",
		multiple: true,
		className: "hidden",
		onChange
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		variant,
		className: cn(className),
		disabled: importing,
		onClick: () => inputRef.current?.click(),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
			className: "size-4",
			strokeWidth: 2
		}), importing ? "Importando…" : label]
	})] });
}
//#endregion
export { ImportMusic as t };
