import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { g as useLibraryStore, h as smartTrackIds } from "./library-store-De03qNHb.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { t as CoverArt } from "./cover-art-CfiZyUfk.mjs";
import { t as Sheet } from "./sheet-BFJB_kfy.mjs";
import { t as Button } from "./button-BOq04oEe.mjs";
import { v as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as EmptyState } from "./empty-state-CeiCfJ4G.mjs";
import { t as PageHeader } from "./page-header-BMt14W36.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/playlists-BvmgyszX.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PlaylistsPage() {
	const playlists = useLibraryStore((s) => s.playlists);
	const tracks = useLibraryStore((s) => s.tracks);
	const createPlaylist = useLibraryStore((s) => s.createPlaylist);
	const [open, setOpen] = (0, import_react.useState)(false);
	const [name, setName] = (0, import_react.useState)("");
	const [description, setDescription] = (0, import_react.useState)("");
	const smart = playlists.filter((p) => p.smart);
	const user = playlists.filter((p) => !p.smart);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "Listas",
				title: "Playlists",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "subtle",
					onClick: () => setOpen(true),
					children: "Nueva"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "px-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-3 text-[11px] uppercase tracking-[0.16em] text-muted",
					children: "Inteligentes"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 gap-3",
					children: smart.map((playlist) => {
						const ids = playlist.smart ? smartTrackIds(playlist.smart, tracks) : playlist.trackIds;
						const cover = tracks.find((t) => t.id === ids[0]);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/playlists/$id",
							params: { id: playlist.id },
							className: "pressable",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverArt, {
									track: cover,
									size: "hero",
									className: "w-full",
									rounded: "rounded-md"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 truncate text-sm text-fg",
									children: playlist.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted",
									children: [ids.length, " canciones"]
								})
							]
						}, playlist.id);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 px-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-3 text-[11px] uppercase tracking-[0.16em] text-muted",
					children: "Tus listas"
				}), user.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					title: "Sin playlists todavía.",
					body: "Crea una lista y añade canciones desde el menú de cada tema.",
					compact: true,
					action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "subtle",
						onClick: () => setOpen(true),
						children: "Crear playlist"
					})
				}) : user.map((playlist) => {
					const cover = tracks.find((t) => t.id === playlist.trackIds[0]);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/playlists/$id",
						params: { id: playlist.id },
						className: "flex items-center gap-3 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverArt, {
							track: cover,
							size: "sm",
							rounded: "rounded-sm"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block truncate text-sm text-fg",
								children: playlist.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs text-muted",
								children: [playlist.trackIds.length, " canciones"]
							})]
						})]
					}, playlist.id);
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
				open,
				onOpenChange: setOpen,
				title: "Nueva playlist",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "flex flex-col gap-3 pb-4",
					onSubmit: (event) => {
						event.preventDefault();
						createPlaylist(name, description);
						setName("");
						setDescription("");
						setOpen(false);
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							required: true,
							value: name,
							onChange: (event) => setName(event.target.value),
							placeholder: "Nombre",
							className: "h-11 rounded-md bg-elevated px-3 text-sm text-fg outline-none"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: description,
							onChange: (event) => setDescription(event.target.value),
							placeholder: "Descripción opcional",
							rows: 3,
							className: "rounded-md bg-elevated px-3 py-2 text-sm text-fg outline-none"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							children: "Crear"
						})
					]
				})
			})
		]
	});
}
//#endregion
export { PlaylistsPage as component };
