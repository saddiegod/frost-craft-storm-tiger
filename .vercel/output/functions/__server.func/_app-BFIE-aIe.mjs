import { i as __toESM } from "./_runtime.mjs";
import { n as require_react } from "./_libs/@radix-ui/react-compose-refs+[...].mjs";
import { a as artistKey, c as cn, d as formatTime, g as useLibraryStore, i as albumKey, l as formatAddedDate, n as EQ_PRESETS, o as audioEngine, r as SLEEP_OPTIONS, t as EQ_BANDS, u as formatBytes } from "./_ssr/library-store-De03qNHb.mjs";
import { n as require_jsx_runtime } from "./_libs/radix-ui__react-context+react.mjs";
import { t as CoverArt } from "./_ssr/cover-art-CfiZyUfk.mjs";
import { t as Sheet } from "./_ssr/sheet-BFJB_kfy.mjs";
import { t as Button } from "./_ssr/button-BOq04oEe.mjs";
import { d as useRouterState, m as Outlet, v as Link, y as useNavigate } from "./_libs/@tanstack/react-router+[...].mjs";
import { C as ChevronDown, _ as Library, a as SkipBack, c as Settings, d as Repeat1, g as ListMusic, h as MicVocal, i as SkipForward, l as Search, m as Pause, n as Trash2, o as Shuffle, p as Play, r as SlidersHorizontal, s as Share2, u as Repeat, v as House, x as Clock3, y as Heart } from "./_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_app-BFIE-aIe.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TABS = [
	{
		to: "/",
		label: "Inicio",
		icon: House,
		match: (p) => p === "/"
	},
	{
		to: "/library",
		label: "Biblioteca",
		icon: Library,
		match: (p) => p.startsWith("/library") || p.startsWith("/album") || p.startsWith("/artist")
	},
	{
		to: "/playlists",
		label: "Playlists",
		icon: ListMusic,
		match: (p) => p.startsWith("/playlists")
	},
	{
		to: "/search",
		label: "Buscar",
		icon: Search,
		match: (p) => p.startsWith("/search")
	},
	{
		to: "/settings",
		label: "Ajustes",
		icon: Settings,
		match: (p) => p.startsWith("/settings")
	}
];
function TabBar() {
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		className: "absolute inset-x-0 bottom-0 z-20 border-t border-border bg-bg/88 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "grid grid-cols-5",
			children: TABS.map((tab) => {
				const active = tab.match(pathname);
				const Icon = tab.icon;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: tab.to,
					className: cn("flex h-[4.5rem] flex-col items-center justify-center gap-1 text-[10px] tracking-wide", active ? "text-fg" : "text-faint"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
						className: "size-[1.35rem]",
						strokeWidth: active ? 2.1 : 1.7
					}), tab.label]
				}) }, tab.to);
			})
		})
	});
}
function MiniPlayer() {
	const currentId = useLibraryStore((s) => s.currentId);
	const tracks = useLibraryStore((s) => s.tracks);
	const isPlaying = useLibraryStore((s) => s.isPlaying);
	const currentTime = useLibraryStore((s) => s.currentTime);
	const duration = useLibraryStore((s) => s.duration);
	const togglePlay = useLibraryStore((s) => s.togglePlay);
	const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
	const openPlayer = useLibraryStore((s) => s.openPlayer);
	const track = tracks.find((t) => t.id === currentId);
	if (!track) return null;
	const progress = duration > 0 ? Math.min(1, currentTime / duration) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pointer-events-none absolute inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 px-2 pb-2",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pointer-events-auto overflow-hidden rounded-[20px] bg-surface/90 shadow-[0_8px_32px_rgba(0,0,0,0.6),0_0_0_1px_rgba(255,255,255,0.08)] backdrop-blur-2xl transition-transform active:scale-[0.98]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-[3px] bg-white/5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-full bg-white transition-[width] duration-150 ease-linear rounded-r-full",
					style: { width: `${progress * 100}%` }
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 px-3 py-2.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "flex min-w-0 flex-1 items-center gap-3 text-left",
						onClick: openPlayer,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverArt, {
							track,
							size: "xs",
							rounded: "rounded-md",
							spinning: isPlaying,
							className: "shadow-md"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "min-w-0 flex-1 flex flex-col justify-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block truncate text-[15px] font-semibold tracking-tight text-fg leading-tight",
								children: track.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block truncate text-[13px] font-medium text-muted/80 leading-tight mt-0.5",
								children: track.artist
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: cn("grid size-10 place-items-center rounded-full transition-colors", track.favorite ? "text-heart bg-heart/10" : "text-muted hover:bg-white/5"),
						"aria-label": "Favorito",
						onClick: () => void toggleFavorite(track.id),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: cn("size-5", track.favorite && "fill-current") })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "grid size-10 place-items-center rounded-full text-fg hover:bg-white/5 transition-colors",
						"aria-label": isPlaying ? "Pausa" : "Reproducir",
						onClick: () => void togglePlay(),
						children: isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "size-6 fill-current" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-6 fill-current ml-0.5" })
					})
				]
			})]
		})
	});
}
function FullPlayer() {
	const show = useLibraryStore((s) => s.showPlayer);
	const close = useLibraryStore((s) => s.closePlayer);
	const tracks = useLibraryStore((s) => s.tracks);
	const currentId = useLibraryStore((s) => s.currentId);
	const isPlaying = useLibraryStore((s) => s.isPlaying);
	const currentTime = useLibraryStore((s) => s.currentTime);
	const duration = useLibraryStore((s) => s.duration);
	const shuffle = useLibraryStore((s) => s.shuffle);
	const repeat = useLibraryStore((s) => s.repeat);
	useLibraryStore((s) => s.volume);
	const togglePlay = useLibraryStore((s) => s.togglePlay);
	const next = useLibraryStore((s) => s.next);
	const prev = useLibraryStore((s) => s.prev);
	const seek = useLibraryStore((s) => s.seek);
	useLibraryStore((s) => s.setVolume);
	const toggleShuffle = useLibraryStore((s) => s.toggleShuffle);
	const cycleRepeat = useLibraryStore((s) => s.cycleRepeat);
	const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
	const setShowQueue = useLibraryStore((s) => s.setShowQueue);
	const setShowEq = useLibraryStore((s) => s.setShowEq);
	const setShowLyrics = useLibraryStore((s) => s.setShowLyrics);
	const setShowSleep = useLibraryStore((s) => s.setShowSleep);
	const setShowInfo = useLibraryStore((s) => s.setShowInfo);
	const shareTrack = useLibraryStore((s) => s.shareTrack);
	const track = tracks.find((t) => t.id === currentId);
	const dragging = (0, import_react.useRef)(false);
	if (!track) return null;
	const total = duration || track.duration || 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("absolute inset-0 z-50 flex flex-col bg-bg/95 backdrop-blur-[64px] transition-[transform,opacity] duration-500 ease-out", show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"),
		"aria-hidden": !show,
		...!show ? { inert: true } : {},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 opacity-30",
				style: { background: "radial-gradient(circle at 50% 0%, rgba(255,255,255,0.1), transparent 60%)" }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative flex items-center justify-between px-5 pt-[max(20px,env(safe-area-inset-top))]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "grid size-10 place-items-center rounded-full bg-surface/50 text-fg hover:bg-surface/80 transition-colors",
						onClick: close,
						"aria-label": "Cerrar",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "size-6" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] font-semibold uppercase tracking-widest text-muted",
							children: "REPRODUCIENDO"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium text-fg mt-0.5",
							children: track.album !== "Álbum desconocido" ? track.album : "LUMA"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "grid size-10 place-items-center rounded-full bg-surface/50 text-fg hover:bg-surface/80 transition-colors",
						onClick: () => setShowInfo(true, track.id),
						"aria-label": "Información",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xl leading-none font-bold",
							children: "···"
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative mx-auto mt-8 w-[85%] max-w-[360px] aspect-square group",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverArt, {
					track,
					size: "hero",
					rounded: "rounded-2xl",
					spinning: isPlaying,
					className: "w-full h-full object-cover shadow-[0_32px_64px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.05)] transition-transform duration-500 ease-out group-hover:scale-[1.02]"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mt-auto mb-6 px-8 flex flex-col justify-end flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-4 mb-8",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1 flex flex-col gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "truncate font-sans font-semibold tracking-tight text-[1.8rem] text-fg",
								children: track.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate text-base text-muted/90 font-medium",
								children: track.artist
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: cn("grid size-11 place-items-center rounded-full", track.favorite ? "text-heart" : "text-muted"),
							onClick: () => void toggleFavorite(track.id),
							"aria-label": "Favorito",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: cn("size-5", track.favorite && "fill-current") })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mt-0 block relative",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sr-only",
								children: "Progreso"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute top-1/2 left-0 right-0 -translate-y-1/2 h-1.5 bg-white/10 rounded-full pointer-events-none overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full bg-white transition-all duration-100 ease-linear",
									style: { width: `${total ? currentTime / total * 100 : 0}%` }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "range",
								min: 0,
								max: total || 1,
								step: .1,
								value: Math.min(currentTime, total),
								onPointerDown: () => {
									dragging.current = true;
								},
								onPointerUp: (event) => {
									dragging.current = false;
									seek(Number(event.currentTarget.value));
								},
								onChange: (event) => {
									if (dragging.current) seek(Number(event.target.value));
								},
								className: "w-full relative z-10 h-6 opacity-0 cursor-pointer"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "mt-1 flex justify-between text-xs font-medium tabular-nums text-muted/80",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatTime(currentTime) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["-", formatTime(total - currentTime)] })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 mb-2 flex items-center justify-between px-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: cn("grid size-12 place-items-center rounded-full transition-colors", shuffle ? "text-accent" : "text-muted hover:bg-white/5"),
								onClick: toggleShuffle,
								"aria-label": "Aleatorio",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shuffle, {
									className: "size-5",
									strokeWidth: 2.5
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "grid size-16 place-items-center rounded-full text-fg hover:bg-white/5 transition-colors active:scale-95",
								onClick: () => void prev(),
								"aria-label": "Anterior",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkipBack, {
									className: "size-9 fill-current",
									strokeWidth: 1
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "grid size-[4.5rem] place-items-center rounded-full bg-white text-black pressable shadow-[0_8px_16px_rgba(255,255,255,0.25)] hover:scale-105 transition-transform",
								onClick: () => void togglePlay(),
								"aria-label": isPlaying ? "Pausa" : "Reproducir",
								children: isPlaying ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "size-8 fill-current" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-8 fill-current ml-1" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "grid size-16 place-items-center rounded-full text-fg hover:bg-white/5 transition-colors active:scale-95",
								onClick: () => void next(),
								"aria-label": "Siguiente",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkipForward, {
									className: "size-9 fill-current",
									strokeWidth: 1
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: cn("grid size-12 place-items-center rounded-full transition-colors", repeat !== "off" ? "text-accent" : "text-muted hover:bg-white/5"),
								onClick: cycleRepeat,
								"aria-label": "Repetir",
								children: repeat === "one" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Repeat1, {
									className: "size-5",
									strokeWidth: 2.5
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Repeat, {
									className: "size-5",
									strokeWidth: 2.5
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 mb-[max(20px,env(safe-area-inset-bottom))] flex items-center justify-between px-2 bg-white/5 backdrop-blur-lg rounded-2xl py-2 shadow-inner border border-white/5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconAction, {
								icon: ListMusic,
								label: "Cola",
								onClick: () => setShowQueue(true)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconAction, {
								icon: MicVocal,
								label: "Letra",
								onClick: () => setShowLyrics(true)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconAction, {
								icon: SlidersHorizontal,
								label: "EQ",
								onClick: () => setShowEq(true)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconAction, {
								icon: Clock3,
								label: "Timer",
								onClick: () => setShowSleep(true)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconAction, {
								icon: Share2,
								label: "AirPlay",
								onClick: () => {
									if (!audioEngine.showAirPlayPicker()) shareTrack(track.id);
								}
							})
						]
					})
				]
			})
		]
	});
}
function IconAction({ icon: Icon, label, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick,
		className: "flex flex-col items-center gap-1 py-2 text-muted",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-[10px] tracking-wide",
			children: label
		})]
	});
}
function QueueSheet() {
	const open = useLibraryStore((s) => s.showQueue);
	const setOpen = useLibraryStore((s) => s.setShowQueue);
	const queue = useLibraryStore((s) => s.queue);
	const index = useLibraryStore((s) => s.index);
	const tracks = useLibraryStore((s) => s.tracks);
	const playFromQueue = useLibraryStore((s) => s.playFromQueue);
	const removeFromQueue = useLibraryStore((s) => s.removeFromQueue);
	const reorderQueue = useLibraryStore((s) => s.reorderQueue);
	const now = queue[index] ? tracks.find((t) => t.id === queue[index]) : null;
	const upcoming = queue.slice(index + 1);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
		open,
		onOpenChange: setOpen,
		title: "Cola",
		children: [
			now ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-2 text-[11px] uppercase tracking-[0.16em] text-muted",
					children: "Reproduciendo ahora"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 rounded-lg bg-elevated px-3 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverArt, {
						track: now,
						size: "xs",
						rounded: "rounded-sm"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate text-sm text-fg",
							children: now.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate text-xs text-muted",
							children: now.artist
						})]
					})]
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-2 text-[11px] uppercase tracking-[0.16em] text-muted",
				children: "A continuación"
			}),
			upcoming.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "py-8 text-sm text-muted",
				children: "No hay canciones siguientes. Añade temas desde la biblioteca."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-col gap-1 pb-6",
				children: upcoming.map((id, i) => {
					const track = tracks.find((t) => t.id === id);
					if (!track) return null;
					const queueIndex = index + 1 + i;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center gap-2 rounded-md px-1 py-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "min-w-0 flex-1 text-left",
								onClick: () => void playFromQueue(queueIndex),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-sm text-fg",
									children: track.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-xs text-muted",
									children: track.artist
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: cn("grid size-10 place-items-center rounded-full text-muted", i === 0 && "hidden"),
								"aria-label": "Subir",
								onClick: () => reorderQueue(queueIndex, queueIndex - 1),
								children: "↑"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "grid size-10 place-items-center rounded-full text-muted",
								"aria-label": "Reproducir ahora",
								onClick: () => void playFromQueue(queueIndex),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-4 fill-current" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "grid size-10 place-items-center rounded-full text-muted",
								"aria-label": "Quitar",
								onClick: () => removeFromQueue(queueIndex),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" })
							})
						]
					}, `${id}-${queueIndex}`);
				})
			})
		]
	});
}
function PlayerOverlays() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EqSheet, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LyricsSheet, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SleepSheet, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InfoSheet, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaylistPicker, {})
	] });
}
function EqSheet() {
	const open = useLibraryStore((s) => s.showEq);
	const setOpen = useLibraryStore((s) => s.setShowEq);
	const settings = useLibraryStore((s) => s.settings);
	const setEq = useLibraryStore((s) => s.setEq);
	const graph = typeof window !== "undefined" ? audioEngine.hasGraph() : false;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
		open,
		onOpenChange: setOpen,
		title: "Ecualizador",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-4 text-sm text-muted",
				children: graph ? "Los presets procesan el audio en este dispositivo con Web Audio." : "El procesamiento se activa al reproducir. Si el navegador bloquea Web Audio, el preset se guarda para más adelante."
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6 flex h-40 items-end justify-between gap-2 px-1",
				children: EQ_BANDS.map((freq, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex h-full flex-1 flex-col items-center justify-end gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "range",
						min: -12,
						max: 12,
						step: 1,
						value: settings.eqGains[i] ?? 0,
						onChange: (event) => {
							const next = [...settings.eqGains];
							next[i] = Number(event.target.value);
							setEq("flat", next);
						},
						className: "h-28 w-6 accent-accent",
						style: {
							writingMode: "vertical-lr",
							direction: "rtl"
						}
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] text-faint",
						children: freq >= 1e3 ? `${freq / 1e3}k` : freq
					})]
				}, freq))
			})
		]
	});
}
function LyricsSheet() {
	const open = useLibraryStore((s) => s.showLyrics);
	const setOpen = useLibraryStore((s) => s.setShowLyrics);
	const tracks = useLibraryStore((s) => s.tracks);
	const currentId = useLibraryStore((s) => s.currentId);
	const currentTime = useLibraryStore((s) => s.currentTime);
	const setLyrics = useLibraryStore((s) => s.setLyrics);
	const track = tracks.find((t) => t.id === currentId);
	const [draft, setDraft] = (0, import_react.useState)("");
	if (!track) return null;
	const lines = parseLrc(track.lyrics ?? "");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange: setOpen,
		title: "Letra",
		children: lines.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-3 pb-6",
			children: lines.map((line, i) => {
				const active = currentTime >= line.at && (lines[i + 1] ? currentTime < lines[i + 1].at : true);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: cn("text-base leading-relaxed", active ? "text-fg" : "text-muted"),
					children: line.text
				}, `${line.at}-${i}`);
			})
		}) : track.lyrics ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "whitespace-pre-wrap text-sm leading-relaxed text-fg",
			children: track.lyrics
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pb-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Esta canción no tiene letra. Pégala aquí. Si usas formato LRC con tiempos, se sincronizará durante la reproducción."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: draft,
					onChange: (event) => setDraft(event.target.value),
					rows: 8,
					className: "mt-4 w-full rounded-md bg-elevated p-3 text-sm text-fg outline-none shadow-[0_0_0_1px_rgb(243_241_236/0.1)]",
					placeholder: "Pega la letra o un archivo LRC…"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "mt-3",
					onClick: () => {
						setLyrics(track.id, draft);
						setDraft("");
					},
					children: "Guardar letra"
				})
			]
		})
	});
}
function parseLrc(raw) {
	const lines = [];
	for (const line of raw.split("\n")) {
		const match = line.match(/\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\](.*)/);
		if (!match) continue;
		const min = Number(match[1]);
		const sec = Number(match[2]);
		const ms = Number((match[3] ?? "0").padEnd(3, "0"));
		lines.push({
			at: min * 60 + sec + ms / 1e3,
			text: match[4].trim()
		});
	}
	return lines;
}
function SleepSheet() {
	const open = useLibraryStore((s) => s.showSleep);
	const setOpen = useLibraryStore((s) => s.setShowSleep);
	const setSleep = useLibraryStore((s) => s.setSleep);
	const sleepUntil = useLibraryStore((s) => s.sleepUntil);
	const sleepEnd = useLibraryStore((s) => s.sleepEndOfTrack);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
		open,
		onOpenChange: setOpen,
		title: "Temporizador",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-4 text-sm text-muted",
			children: sleepEnd ? "Se detendrá al terminar esta canción." : sleepUntil ? `Activo · queda ${Math.max(1, Math.round((sleepUntil - Date.now()) / 6e4))} min` : "La reproducción se detendrá automáticamente."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-3 gap-2",
			children: [
				SLEEP_OPTIONS.map((min) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setSleep(min),
					className: "h-12 rounded-md bg-elevated text-sm text-fg",
					children: [min, " min"]
				}, min)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setSleep("end"),
					className: "h-12 rounded-md bg-elevated text-sm text-fg",
					children: "Fin de la canción"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setSleep(null),
					className: "h-12 rounded-md bg-elevated text-sm text-muted",
					children: "Cancelar"
				})
			]
		})]
	});
}
function InfoSheet() {
	const open = useLibraryStore((s) => s.showInfo);
	const setOpen = useLibraryStore((s) => s.setShowInfo);
	const tracks = useLibraryStore((s) => s.tracks);
	const currentId = useLibraryStore((s) => s.currentId);
	const id = useLibraryStore((s) => s.infoTrackId) ?? currentId;
	const track = tracks.find((t) => t.id === id);
	if (!track) return null;
	const rows = [
		["Título", track.title],
		["Artista", track.artist],
		["Álbum", track.album],
		["Género", track.genre || "—"],
		["Año", track.year ? String(track.year) : "—"],
		["Duración", formatTime(track.duration)],
		["Formato", track.format.toUpperCase()],
		["Tamaño", formatBytes(track.size)],
		["Ubicación", `${track.folder} / ${track.fileName}`],
		["Añadida", formatAddedDate(track.addedAt)],
		["Reproducciones", String(track.playCount)]
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange: setOpen,
		title: "Información",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
			className: "divide-y divide-border pb-4",
			children: rows.map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-4 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
					className: "text-xs uppercase tracking-[0.14em] text-muted",
					children: label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
					className: "max-w-[60%] text-right text-sm text-fg",
					children: value
				})]
			}, label))
		})
	});
}
function PlaylistPicker() {
	const id = useLibraryStore((s) => s.playlistPickerFor);
	const setId = useLibraryStore((s) => s.setPlaylistPickerFor);
	const playlists = useLibraryStore((s) => s.playlists);
	const addToPlaylist = useLibraryStore((s) => s.addToPlaylist);
	const createPlaylist = useLibraryStore((s) => s.createPlaylist);
	const [name, setName] = (0, import_react.useState)("");
	const userLists = playlists.filter((p) => !p.smart);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
		open: Boolean(id),
		onOpenChange: (open) => !open && setId(null),
		title: "Añadir a playlist",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "mb-4 flex gap-2",
			onSubmit: (event) => {
				event.preventDefault();
				if (!id || !name.trim()) return;
				createPlaylist(name.trim()).then((playlistId) => addToPlaylist(playlistId, id));
				setName("");
				setId(null);
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				value: name,
				onChange: (event) => setName(event.target.value),
				placeholder: "Nueva playlist",
				className: "h-11 flex-1 rounded-full bg-elevated px-4 text-sm text-fg outline-none"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				variant: "subtle",
				children: "Crear"
			})]
		}), userLists.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "pb-6 text-sm text-muted",
			children: "Todavía no tienes playlists. Crea una arriba."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "pb-6",
			children: userLists.map((playlist) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "flex h-12 w-full items-center justify-between text-left text-sm text-fg",
				onClick: () => {
					if (id) addToPlaylist(playlist.id, id);
					setId(null);
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: playlist.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-muted",
					children: playlist.trackIds.length
				})]
			}) }, playlist.id))
		})]
	});
}
function ContextSheet() {
	const context = useLibraryStore((s) => s.context);
	const setContext = useLibraryStore((s) => s.setContext);
	const tracks = useLibraryStore((s) => s.tracks);
	const playTrack = useLibraryStore((s) => s.playTrack);
	const playNext = useLibraryStore((s) => s.playNext);
	const addToQueue = useLibraryStore((s) => s.addToQueue);
	const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
	const setPlaylistPickerFor = useLibraryStore((s) => s.setPlaylistPickerFor);
	const shareTrack = useLibraryStore((s) => s.shareTrack);
	const setShowInfo = useLibraryStore((s) => s.setShowInfo);
	const deleteFromLibrary = useLibraryStore((s) => s.deleteFromLibrary);
	const navigate = useNavigate();
	const track = context?.type === "track" ? tracks.find((t) => t.id === context.id) : void 0;
	const open = Boolean(track);
	const close = () => setContext(null);
	const items = track ? [
		{
			label: "Reproducir",
			onClick: () => {
				playTrack(track.id);
				close();
			}
		},
		{
			label: "Reproducir después",
			onClick: () => {
				playNext(track.id);
				close();
			}
		},
		{
			label: "Añadir a cola",
			onClick: () => {
				addToQueue(track.id);
				close();
			}
		},
		{
			label: "Añadir a playlist",
			onClick: () => {
				setPlaylistPickerFor(track.id);
				close();
			}
		},
		{
			label: track.favorite ? "Quitar de favoritos" : "Favorito",
			onClick: () => {
				toggleFavorite(track.id);
				close();
			}
		},
		{
			label: "Ver álbum",
			onClick: () => {
				navigate({
					to: "/album/$id",
					params: { id: encodeURIComponent(albumKey(track.artist, track.album)) }
				});
				close();
			}
		},
		{
			label: "Ver artista",
			onClick: () => {
				navigate({
					to: "/artist/$id",
					params: { id: encodeURIComponent(artistKey(track.artist)) }
				});
				close();
			}
		},
		{
			label: "Compartir",
			onClick: () => {
				shareTrack(track.id);
				close();
			}
		},
		{
			label: "Información",
			onClick: () => {
				setShowInfo(true, track.id);
				close();
			}
		},
		{
			label: "Eliminar de biblioteca",
			danger: true,
			onClick: () => {
				deleteFromLibrary(track.id);
				close();
			}
		}
	] : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
		open,
		onOpenChange: (next) => !next && close(),
		title: track?.title ?? "Opciones",
		children: [track ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 flex items-center gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverArt, {
				track,
				size: "sm",
				rounded: "rounded-sm"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "truncate text-sm text-fg",
					children: track.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "truncate text-xs text-muted",
					children: [
						track.artist,
						" · ",
						track.album
					]
				})]
			})]
		}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "pb-4",
			children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: item.onClick,
				className: `flex h-12 w-full items-center text-left text-sm ${item.danger ? "text-heart" : "text-fg"}`,
				children: item.label
			}) }, item.label))
		})]
	});
}
function AppShell({ children }) {
	const hydrate = useLibraryStore((s) => s.hydrate);
	const hydrated = useLibraryStore((s) => s.hydrated);
	const currentId = useLibraryStore((s) => s.currentId);
	const toast = useLibraryStore((s) => s.toast);
	const clearToast = useLibraryStore((s) => s.clearToast);
	const importing = useLibraryStore((s) => s.importing);
	const importProgress = useLibraryStore((s) => s.importProgress);
	(0, import_react.useEffect)(() => {
		hydrate();
	}, [hydrate]);
	(0, import_react.useEffect)(() => {
		if (!toast) return;
		const t = window.setTimeout(clearToast, 2600);
		return () => window.clearTimeout(t);
	}, [toast, clearToast]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "luma-frame",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "luma-phone",
			children: !hydrated ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Splash, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: cn("absolute inset-x-0 top-0 bottom-[4.5rem] overflow-y-auto hide-scroll", currentId && "bottom-[calc(8.25rem+env(safe-area-inset-bottom))]"),
					children: children ?? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniPlayer, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabBar, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FullPlayer, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueueSheet, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayerOverlays, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContextSheet, {}),
				toast ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pointer-events-none absolute inset-x-0 top-8 z-[60] flex justify-center px-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-full bg-elevated px-4 py-2 text-xs text-fg shadow-[0_0_0_1px_rgb(243_241_236/0.12)]",
						children: toast
					})
				}) : null,
				importing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute inset-x-0 top-0 z-40 h-0.5 bg-fg/10",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-full bg-accent transition-[width] duration-200",
						style: { width: `${importProgress.total ? importProgress.done / importProgress.total * 100 : 10}%` }
					})
				}) : null
			] })
		})
	});
}
function Splash() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid size-full place-items-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "stagger-in text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] uppercase tracking-[0.28em] text-muted",
				children: "Reproductor local"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-5xl text-fg",
				children: "LUMA 1"
			})]
		})
	});
}
function AppLayout() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) });
}
//#endregion
export { AppLayout as component };
