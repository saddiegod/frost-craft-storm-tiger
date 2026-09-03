import { c as cn, g as useLibraryStore, n as EQ_PRESETS, u as formatBytes } from "./library-store-De03qNHb.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { t as Button } from "./button-BOq04oEe.mjs";
import { t as PageHeader } from "./page-header-BMt14W36.mjs";
import { t as ImportMusic } from "./import-music-C71q3bYS.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings-CQ-gg4Eg.js
var import_jsx_runtime = require_jsx_runtime();
var SHARE_INTAKE_NOTES = {
	web: "El Web Share Target API no está disponible en Safari iOS. En la web, la importación se hace con el selector de archivos.",
	native: "Para recibir canciones desde Telegram u otras apps hace falta un target nativo: una Share Extension de iOS (Swift) o un development build de Expo con expo-share-intent. El archivo llegaría a SharedFileIntake.ingest y reutilizaría el mismo pipeline de metadatos / IndexedDB."
};
var BACKGROUND_AUDIO_NOTES = {
	web: "Safari iOS mantiene audio de un PWA si se inició con un gesto del usuario y se usa un elemento <audio>. Media Session alimenta la pantalla de bloqueo en iOS 15+.",
	native: "CarPlay, widgets, Siri y control total de segundo plano requieren un binario nativo (UIBackgroundModes audio, Now Playing Info Center, CarPlay template, App Intents)."
};
function SettingsPage() {
	const tracks = useLibraryStore((s) => s.tracks);
	const settings = useLibraryStore((s) => s.settings);
	const setEq = useLibraryStore((s) => s.setEq);
	const setShowEq = useLibraryStore((s) => s.setShowEq);
	const loadDemos = useLibraryStore((s) => s.loadDemos);
	const bytes = tracks.reduce((sum, t) => sum + t.size, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			kicker: "LUMA 1",
			title: "Ajustes"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-5 space-y-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-3 text-[11px] uppercase tracking-[0.16em] text-muted",
						children: "Biblioteca"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-fg",
						children: [
							tracks.length,
							" canciones · ",
							formatBytes(bytes),
							" en este dispositivo"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: "La música se guarda en el almacenamiento local del navegador. No hay cuentas ni servidor de streaming."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImportMusic, { variant: "subtle" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							onClick: () => void loadDemos(),
							children: "Piezas de demostración"
						})]
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-3 text-[11px] uppercase tracking-[0.16em] text-muted",
						children: "Audio"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-3 text-sm text-muted",
						children: "Preset de ecualizador. El procesamiento usa Web Audio en este dispositivo."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: Object.keys(EQ_PRESETS).map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setEq(id),
							className: cn("h-9 rounded-full px-3 text-sm", settings.eqPreset === id ? "bg-accent text-accent-fg" : "bg-elevated text-fg"),
							children: EQ_PRESETS[id].label
						}, id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						className: "mt-2 px-0",
						onClick: () => setShowEq(true),
						children: "Abrir ecualizador"
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-3 text-[11px] uppercase tracking-[0.16em] text-muted",
						children: "Reproducción en segundo plano"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm leading-relaxed text-muted",
						children: BACKGROUND_AUDIO_NOTES.web
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm leading-relaxed text-muted",
						children: BACKGROUND_AUDIO_NOTES.native
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-3 text-[11px] uppercase tracking-[0.16em] text-muted",
						children: "Compartir desde otras apps"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm leading-relaxed text-muted",
						children: SHARE_INTAKE_NOTES.web
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm leading-relaxed text-muted",
						children: SHARE_INTAKE_NOTES.native
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-3 text-[11px] uppercase tracking-[0.16em] text-muted",
					children: "Formatos"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm leading-relaxed text-muted",
					children: "Compatibles cuando el navegador lo permite: MP3, M4A, AAC, WAV, FLAC. OGG/Opus no se reproducen en Safari iOS. El archivo se importa igual y se podrá escuchar en otro navegador."
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-3 text-[11px] uppercase tracking-[0.16em] text-muted",
					children: "Acento"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "El acento actual es moonlight. En una siguiente versión podrás cambiar la paleta sin reconstruir la app: el color vive en tokens CSS (`--color-accent`)."
				})] })
			]
		})]
	});
}
//#endregion
export { SettingsPage as component };
