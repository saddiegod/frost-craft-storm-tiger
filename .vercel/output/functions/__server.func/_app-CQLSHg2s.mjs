import { i as __toESM } from "./_runtime.mjs";
import { n as require_react } from "./_libs/@radix-ui/react-compose-refs+[...].mjs";
import { g as useLibraryStore, p as greetingForHour } from "./_ssr/library-store-De03qNHb.mjs";
import { n as require_jsx_runtime } from "./_libs/radix-ui__react-context+react.mjs";
import { t as Button } from "./_ssr/button-BOq04oEe.mjs";
import { v as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { y as Heart } from "./_libs/lucide-react.mjs";
import { t as EmptyState } from "./_ssr/empty-state-CeiCfJ4G.mjs";
import { t as PageHeader } from "./_ssr/page-header-BMt14W36.mjs";
import { t as TrackRow } from "./_ssr/track-row-DEuZHRk1.mjs";
import { o as recommend, t as groupAlbums } from "./_ssr/library-DNCxQgKR.mjs";
import { t as AlbumCard } from "./_ssr/album-card-ihCdBhvF.mjs";
import { t as ImportMusic } from "./_ssr/import-music-C71q3bYS.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_app-CQLSHg2s.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function HomePage() {
	const tracks = useLibraryStore((s) => s.tracks);
	const loadDemos = useLibraryStore((s) => s.loadDemos);
	const importing = useLibraryStore((s) => s.importing);
	const [kicker, setKicker] = (0, import_react.useState)("Hoy");
	(0, import_react.useEffect)(() => {
		setKicker(greetingForHour((/* @__PURE__ */ new Date()).getHours()));
	}, []);
	const recentPlayed = [...tracks].filter((t) => t.lastPlayedAt).sort((a, b) => (b.lastPlayedAt ?? 0) - (a.lastPlayedAt ?? 0)).slice(0, 12);
	const recentAlbums = groupAlbums(recentPlayed.length ? recentPlayed : tracks).slice(0, 10);
	const favorites = tracks.filter((t) => t.favorite).slice(0, 8);
	const added = [...tracks].sort((a, b) => b.addedAt - a.addedAt).slice(0, 8);
	const forYou = recommend(tracks, 8);
	const ids = tracks.map((t) => t.id);
	if (tracks.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			kicker: "LUMA",
			title: "Inicio"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "Tu biblioteca está esperando.",
			body: "Importa los archivos que ya tienes en tu teléfono. Nada se sube a ningún servidor.",
			action: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImportMusic, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					disabled: importing,
					onClick: () => void loadDemos(),
					children: "Explorar con piezas de demostración"
				})]
			})
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker,
				title: "LUMA 1",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImportMusic, {
					variant: "subtle",
					label: "Añadir"
				})
			}),
			recentAlbums.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-3 px-5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl text-fg",
						children: "Escuchado recientemente"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hide-scroll flex gap-3 overflow-x-auto px-5",
					children: recentAlbums.map((album) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlbumCard, { album }, album.id))
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 px-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl text-fg",
						children: "Tus canciones"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/library",
						className: "text-xs text-muted",
						children: "Ver todo"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: tracks.slice(0, 6).map((track) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackRow, {
					track,
					queue: ids,
					showAlbum: true
				}, track.id)) })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 px-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "flex items-center gap-2 font-display text-xl text-fg",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "size-4 text-heart" }), "Favoritos"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/playlists/$id",
						params: { id: "smart_favorites" },
						className: "text-xs text-muted",
						children: "Ver todo"
					})]
				}), favorites.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Marca canciones con el corazón para verlas aquí."
				}) : favorites.map((track) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackRow, {
					track,
					queue: favorites.map((t) => t.id)
				}, track.id))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 px-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-3 font-display text-xl text-fg",
					children: "Añadido recientemente"
				}), added.map((track) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackRow, {
					track,
					queue: added.map((t) => t.id),
					showAlbum: true
				}, track.id))]
			}),
			forYou.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 px-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-3 font-display text-xl text-fg",
						children: "Para ti"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-3 text-xs text-muted",
						children: "Basado en favoritos, historial y reproducciones de esta biblioteca."
					}),
					forYou.map((track) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackRow, {
						track,
						queue: forYou.map((t) => t.id),
						showAlbum: true
					}, track.id))
				]
			}) : null
		]
	});
}
//#endregion
export { HomePage as component };
