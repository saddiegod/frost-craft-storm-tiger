import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { d as formatTime, g as useLibraryStore, h as smartTrackIds } from "./library-store-BoDYsgr2.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { t as CoverArt } from "./cover-art-BizbBYiL.mjs";
import { t as Button } from "./button-CocqY4x-.mjs";
import { y as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as Trash2, o as Shuffle, p as Play } from "../_libs/lucide-react.mjs";
import { t as EmptyState } from "./empty-state-rDIa0wEE.mjs";
import { t as PageHeader } from "./page-header-BMt14W36.mjs";
import { t as TrackRow } from "./track-row-qxW7mssU.mjs";
import { n as Route } from "./router-DyEgDomS.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/playlists._id-aqhvPvi7.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PlaylistDetail() {
	const { id } = Route.useParams();
	const playlists = useLibraryStore((s) => s.playlists);
	const tracks = useLibraryStore((s) => s.tracks);
	const playTrack = useLibraryStore((s) => s.playTrack);
	const updatePlaylist = useLibraryStore((s) => s.updatePlaylist);
	const deletePlaylist = useLibraryStore((s) => s.deletePlaylist);
	const removeFromPlaylist = useLibraryStore((s) => s.removeFromPlaylist);
	const reorderPlaylist = useLibraryStore((s) => s.reorderPlaylist);
	const navigate = useNavigate();
	const playlist = playlists.find((p) => p.id === id);
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [name, setName] = (0, import_react.useState)(playlist?.name ?? "");
	const [description, setDescription] = (0, import_react.useState)(playlist?.description ?? "");
	if (!playlist) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Playlist",
			back: "/playlists"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "No existe esta lista.",
			body: "Puede que la hayas eliminado.",
			compact: true
		})]
	});
	const ids = playlist.smart ? smartTrackIds(playlist.smart, tracks) : playlist.trackIds;
	const list = ids.map((tid) => tracks.find((t) => t.id === tid)).filter((t) => Boolean(t));
	const cover = list[0];
	const duration = list.reduce((sum, t) => sum + t.duration, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: playlist.name,
			back: "/playlists"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverArt, {
						track: cover,
						size: "lg",
						rounded: "rounded-md"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [
							playlist.smart ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] uppercase tracking-[0.16em] text-muted",
								children: "Lista inteligente"
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-sm text-muted",
								children: [
									list.length,
									" canciones · ",
									formatTime(duration)
								]
							}),
							playlist.description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-muted",
								children: playlist.description
							}) : null
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						disabled: list.length === 0,
						onClick: () => {
							if (list[0]) playTrack(list[0].id, ids);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-4 fill-current ml-0.5" }), "Reproducir"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "subtle",
						disabled: list.length === 0,
						onClick: () => {
							const shuffled = [...ids].sort(() => Math.random() - .5);
							if (shuffled[0]) playTrack(shuffled[0], shuffled);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shuffle, { className: "size-4" }), "Aleatorio"]
					})]
				}),
				!playlist.smart ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: () => setEditing((v) => !v),
						children: editing ? "Cerrar" : "Editar"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "danger",
						onClick: () => {
							deletePlaylist(playlist.id);
							navigate({ to: "/playlists" });
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" }), "Eliminar"]
					})]
				}) : null,
				editing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-4 flex flex-col gap-2",
					onSubmit: (event) => {
						event.preventDefault();
						updatePlaylist(playlist.id, {
							name,
							description
						});
						setEditing(false);
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: name,
							onChange: (event) => setName(event.target.value),
							className: "h-11 rounded-md bg-elevated px-3 text-sm text-fg outline-none"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: description,
							onChange: (event) => setDescription(event.target.value),
							rows: 2,
							className: "rounded-md bg-elevated px-3 py-2 text-sm text-fg outline-none"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							children: "Guardar"
						})
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: list.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
						title: "Lista vacía.",
						body: "Mantén pulsada una canción y elige Añadir a playlist.",
						compact: true
					}) : list.map((track, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "min-w-0 flex-1",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackRow, {
								track,
								queue: ids
							})
						}), !playlist.smart ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "grid size-8 place-items-center text-faint",
									disabled: index === 0,
									onClick: () => void reorderPlaylist(playlist.id, index, index - 1),
									children: "↑"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "grid size-8 place-items-center text-faint",
									disabled: index === list.length - 1,
									onClick: () => void reorderPlaylist(playlist.id, index, index + 1),
									children: "↓"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "grid size-8 place-items-center text-heart",
									onClick: () => void removeFromPlaylist(playlist.id, track.id),
									children: "×"
								})
							]
						}) : null]
					}, track.id))
				})
			]
		})]
	});
}
//#endregion
export { PlaylistDetail as component };
