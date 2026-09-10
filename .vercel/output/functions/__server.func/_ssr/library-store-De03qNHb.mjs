import { t as clsx } from "../_libs/clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { t as create } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/library-store-De03qNHb.js
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function formatTime(seconds) {
	if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
	const s = Math.floor(seconds % 60);
	const m = Math.floor(seconds / 60) % 60;
	const h = Math.floor(seconds / 3600);
	if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
	return `${m}:${String(s).padStart(2, "0")}`;
}
function formatBytes(bytes) {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / 1048576).toFixed(1)} MB`;
}
function formatAddedDate(ts) {
	try {
		return new Intl.DateTimeFormat("es-MX", {
			day: "numeric",
			month: "short",
			year: "numeric"
		}).format(new Date(ts));
	} catch {
		return "";
	}
}
function hashString(input) {
	let h = 2166136261;
	for (let i = 0; i < input.length; i += 1) {
		h ^= input.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return h >>> 0;
}
function greetingForHour(hour) {
	if (hour < 6 || hour >= 21) return "Buenas noches";
	if (hour < 12) return "Buenos días";
	return "Buenas tardes";
}
function uniqueId(prefix = "id") {
	if (typeof crypto !== "undefined" && "randomUUID" in crypto) return `${prefix}_${crypto.randomUUID()}`;
	return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
var PALETTES = [
	[
		"#1b1d22",
		"#3d4650",
		"#c5d0d4"
	],
	[
		"#16141a",
		"#4a3f46",
		"#e2cfc6"
	],
	[
		"#12151a",
		"#2c4a4e",
		"#8fb3b0"
	],
	[
		"#17120f",
		"#5a3a32",
		"#d7b7a5"
	],
	[
		"#101218",
		"#24344a",
		"#9bb0c9"
	],
	[
		"#14110f",
		"#3f372c",
		"#cfc3ae"
	],
	[
		"#101413",
		"#2b4038",
		"#b7c9b6"
	],
	[
		"#161318",
		"#46364a",
		"#d4c2d0"
	]
];
function generativeCoverDataUrl(seed, size = 400) {
	if (typeof document === "undefined") return "";
	const canvas = document.createElement("canvas");
	canvas.width = size;
	canvas.height = size;
	const ctx = canvas.getContext("2d");
	if (!ctx) return "";
	const h = hashString(seed || "luma");
	const palette = PALETTES[h % PALETTES.length];
	ctx.fillStyle = palette[0];
	ctx.fillRect(0, 0, size, size);
	const rng = mulberry(h);
	for (let i = 0; i < 3; i += 1) {
		const x = rng() * size;
		const y = rng() * size;
		const r = size * (.28 + rng() * .42);
		const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
		gradient.addColorStop(0, withAlpha(palette[1 + i % 2], .72));
		gradient.addColorStop(1, withAlpha(palette[0], 0));
		ctx.fillStyle = gradient;
		ctx.fillRect(0, 0, size, size);
	}
	ctx.strokeStyle = withAlpha("#f3f1ec", .16);
	ctx.lineWidth = Math.max(1, size * .006);
	ctx.beginPath();
	ctx.arc(size * .72, size * .28, size * .18, 0, Math.PI * 1.4);
	ctx.stroke();
	ctx.beginPath();
	ctx.moveTo(size * .12, size * .78);
	ctx.lineTo(size * .88, size * .78);
	ctx.strokeStyle = withAlpha("#f3f1ec", .1);
	ctx.stroke();
	const letter = (seed.split("::")[1] || seed || "L").trim().charAt(0).toUpperCase() || "L";
	ctx.fillStyle = withAlpha("#f3f1ec", .88);
	ctx.font = `500 ${Math.round(size * .28)}px "Fraunces", serif`;
	ctx.textAlign = "left";
	ctx.textBaseline = "alphabetic";
	ctx.fillText(letter, size * .12, size * .72);
	return canvas.toDataURL("image/jpeg", .86);
}
function mulberry(seed) {
	let t = seed || 1;
	return () => {
		t += 1831565813;
		let x = Math.imul(t ^ t >>> 15, 1 | t);
		x ^= x + Math.imul(x ^ x >>> 7, 61 | x);
		return ((x ^ x >>> 14) >>> 0) / 4294967296;
	};
}
function withAlpha(hex, alpha) {
	const n = hex.replace("#", "");
	return `rgba(${Number.parseInt(n.slice(0, 2), 16)}, ${Number.parseInt(n.slice(2, 4), 16)}, ${Number.parseInt(n.slice(4, 6), 16)}, ${alpha})`;
}
var urlCache = /* @__PURE__ */ new Map();
var generativeCache = /* @__PURE__ */ new Map();
async function objectUrlForCover(id, loader) {
	const cached = urlCache.get(id);
	if (cached) return cached;
	const blob = await loader();
	if (!blob) return null;
	const url = URL.createObjectURL(blob);
	urlCache.set(id, url);
	return url;
}
function revokeCoverUrl(id) {
	const url = urlCache.get(id);
	if (url) {
		URL.revokeObjectURL(url);
		urlCache.delete(id);
	}
}
function cachedGenerativeCover(seed) {
	const hit = generativeCache.get(seed);
	if (hit) return hit;
	const url = generativeCoverDataUrl(seed);
	if (url) generativeCache.set(seed, url);
	return url;
}
var AUDIO_EXTENSIONS = [
	"mp3",
	"m4a",
	"aac",
	"flac",
	"wav",
	"ogg",
	"opus",
	"aiff",
	"aif"
];
var EQ_BANDS = [
	60,
	170,
	350,
	1e3,
	3500,
	8e3,
	14e3
];
var EQ_PRESETS = {
	flat: {
		label: "Flat",
		gains: [
			0,
			0,
			0,
			0,
			0,
			0,
			0
		]
	},
	bass: {
		label: "Bass Boost",
		gains: [
			7,
			5,
			2,
			0,
			-1,
			0,
			0
		]
	},
	treble: {
		label: "Treble",
		gains: [
			-1,
			0,
			0,
			1,
			3,
			6,
			7
		]
	},
	vocal: {
		label: "Vocal",
		gains: [
			-3,
			-1,
			1,
			5,
			4,
			1,
			-1
		]
	},
	rock: {
		label: "Rock",
		gains: [
			5,
			3,
			-1,
			1,
			3,
			4,
			5
		]
	},
	electronic: {
		label: "Electronic",
		gains: [
			6,
			4,
			0,
			-2,
			1,
			4,
			6
		]
	},
	classical: {
		label: "Classical",
		gains: [
			3,
			2,
			0,
			0,
			2,
			4,
			5
		]
	}
};
var SLEEP_OPTIONS = [
	5,
	10,
	15,
	30,
	45,
	60
];
function albumKey(artist, album) {
	return `album:${artist.trim().toLowerCase()}::${album.trim().toLowerCase()}`;
}
function artistKey(artist) {
	return `artist:${artist.trim().toLowerCase()}`;
}
function formatFromName(name, mime = "") {
	const ext = name.split(".").pop()?.toLowerCase() ?? "";
	if (AUDIO_EXTENSIONS.includes(ext)) return ext;
	if (mime.includes("mpeg")) return "mp3";
	if (mime.includes("mp4") || mime.includes("m4a") || mime.includes("aac")) return "m4a";
	if (mime.includes("flac")) return "flac";
	if (mime.includes("wav")) return "wav";
	if (mime.includes("ogg")) return "ogg";
	return "unknown";
}
var DB_NAME = "luma-music";
var DB_VERSION = 1;
var dbPromise = null;
function openDb() {
	if (typeof indexedDB === "undefined") return Promise.reject(/* @__PURE__ */ new Error("IndexedDB no está disponible"));
	if (!dbPromise) dbPromise = new Promise((resolve, reject) => {
		const req = indexedDB.open(DB_NAME, DB_VERSION);
		req.onupgradeneeded = () => {
			const db = req.result;
			if (!db.objectStoreNames.contains("tracks")) db.createObjectStore("tracks", { keyPath: "id" });
			if (!db.objectStoreNames.contains("audio")) db.createObjectStore("audio");
			if (!db.objectStoreNames.contains("covers")) db.createObjectStore("covers");
			if (!db.objectStoreNames.contains("playlists")) db.createObjectStore("playlists", { keyPath: "id" });
			if (!db.objectStoreNames.contains("kv")) db.createObjectStore("kv");
		};
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error ?? /* @__PURE__ */ new Error("No se pudo abrir la base local"));
	});
	return dbPromise;
}
function tx(store, mode, run) {
	return openDb().then((db) => new Promise((resolve, reject) => {
		const transaction = db.transaction(store, mode);
		const request = run(transaction.objectStore(store));
		transaction.oncomplete = () => {
			resolve(request ? request.result : void 0);
		};
		transaction.onerror = () => {
			reject(transaction.error ?? /* @__PURE__ */ new Error("Error de almacenamiento"));
		};
		if (request) request.onerror = () => reject(request.error ?? /* @__PURE__ */ new Error("Error de almacenamiento"));
	}));
}
async function getAllTracks() {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const request = db.transaction("tracks").objectStore("tracks").getAll();
		request.onsuccess = () => resolve(request.result ?? []);
		request.onerror = () => reject(request.error);
	});
}
async function putTrack(track) {
	await tx("tracks", "readwrite", (store) => store.put(track));
}
async function deleteTrackRecord(id) {
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const transaction = db.transaction([
			"tracks",
			"audio",
			"covers"
		], "readwrite");
		transaction.objectStore("tracks").delete(id);
		transaction.objectStore("audio").delete(id);
		transaction.objectStore("covers").delete(id);
		transaction.oncomplete = () => resolve();
		transaction.onerror = () => reject(transaction.error);
	});
}
async function putAudio(id, blob) {
	await tx("audio", "readwrite", (store) => store.put(blob, id));
}
async function getAudio(id) {
	return tx("audio", "readonly", (store) => store.get(id));
}
async function putCover(id, blob) {
	await tx("covers", "readwrite", (store) => store.put(blob, id));
}
async function getCover(id) {
	return tx("covers", "readonly", (store) => store.get(id));
}
async function getAllPlaylists() {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const request = db.transaction("playlists").objectStore("playlists").getAll();
		request.onsuccess = () => resolve(request.result ?? []);
		request.onerror = () => reject(request.error);
	});
}
async function putPlaylist(playlist) {
	await tx("playlists", "readwrite", (store) => store.put(playlist));
}
async function deletePlaylistRecord(id) {
	await tx("playlists", "readwrite", (store) => store.delete(id));
}
async function kvGet(key) {
	return tx("kv", "readonly", (store) => store.get(key));
}
async function kvSet(key, value) {
	await tx("kv", "readwrite", (store) => store.put(value, key));
}
var defaultSettings = () => ({
	eqPreset: "flat",
	eqGains: [...EQ_PRESETS.flat.gains],
	accent: "moon",
	reduceMotion: false
});
var defaultSession = () => ({
	currentId: null,
	queue: [],
	index: 0,
	position: 0,
	shuffle: false,
	repeat: "off",
	volume: .9
});
var AudioEngine = class {
	audio = null;
	ctx = null;
	source = null;
	filters = [];
	gain = null;
	objectUrl = null;
	graphReady = false;
	callbacks = null;
	volume = .9;
	gains = [...EQ_PRESETS.flat.gains];
	attach(callbacks) {
		this.callbacks = callbacks;
		this.ensureAudio();
	}
	ensureAudio() {
		if (this.audio) return this.audio;
		const audio = document.createElement("audio");
		audio.preload = "auto";
		audio.setAttribute("playsinline", "true");
		audio.setAttribute("webkit-playsinline", "true");
		audio.crossOrigin = "anonymous";
		audio.addEventListener("timeupdate", () => {
			this.callbacks?.onTime(audio.currentTime, audio.duration || 0);
		});
		audio.addEventListener("loadedmetadata", () => {
			this.callbacks?.onTime(audio.currentTime, audio.duration || 0);
		});
		audio.addEventListener("ended", () => this.callbacks?.onEnded());
		audio.addEventListener("play", () => this.callbacks?.onPlay());
		audio.addEventListener("pause", () => this.callbacks?.onPause());
		audio.addEventListener("error", () => {
			this.callbacks?.onError("No se pudo reproducir este archivo.");
		});
		this.audio = audio;
		return audio;
	}
	async ensureGraph() {
		const audio = this.ensureAudio();
		if (this.graphReady) {
			if (this.ctx?.state === "suspended") await this.ctx.resume();
			return;
		}
		try {
			const ctx = new (window.AudioContext || window.webkitAudioContext)();
			const source = ctx.createMediaElementSource(audio);
			const gain = ctx.createGain();
			gain.gain.value = this.volume;
			const filters = EQ_BANDS.map((freq, i) => {
				const filter = ctx.createBiquadFilter();
				filter.type = i === 0 ? "lowshelf" : i === EQ_BANDS.length - 1 ? "highshelf" : "peaking";
				filter.frequency.value = freq;
				filter.Q.value = 1.1;
				filter.gain.value = this.gains[i] ?? 0;
				return filter;
			});
			source.connect(filters[0]);
			for (let i = 0; i < filters.length - 1; i += 1) filters[i].connect(filters[i + 1]);
			filters[filters.length - 1].connect(gain);
			gain.connect(ctx.destination);
			this.ctx = ctx;
			this.source = source;
			this.gain = gain;
			this.filters = filters;
			this.graphReady = true;
			if (ctx.state === "suspended") await ctx.resume();
		} catch {
			this.graphReady = false;
		}
	}
	get element() {
		return this.ensureAudio();
	}
	async load(blob, startAt = 0) {
		const audio = this.ensureAudio();
		if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
		this.objectUrl = URL.createObjectURL(blob);
		audio.src = this.objectUrl;
		if (startAt > 0) {
			const seek = () => {
				audio.currentTime = startAt;
				audio.removeEventListener("loadedmetadata", seek);
			};
			audio.addEventListener("loadedmetadata", seek);
		}
		audio.load();
	}
	async play() {
		const audio = this.ensureAudio();
		await this.ensureGraph();
		try {
			await audio.play();
		} catch (error) {
			const message = error instanceof Error ? error.message : "No se pudo iniciar la reproducción";
			this.callbacks?.onError(message);
		}
	}
	pause() {
		this.audio?.pause();
	}
	seek(seconds) {
		if (!this.audio) return;
		this.audio.currentTime = Math.max(0, seconds);
	}
	setVolume(value) {
		this.volume = Math.min(1, Math.max(0, value));
		if (this.gain) this.gain.gain.value = this.volume;
		if (this.audio) this.audio.volume = this.graphReady ? 1 : this.volume;
	}
	setEq(preset, custom) {
		this.gains = custom ?? [...EQ_PRESETS[preset].gains];
		this.filters.forEach((filter, i) => {
			filter.gain.value = this.gains[i] ?? 0;
		});
	}
	currentTime() {
		return this.audio?.currentTime ?? 0;
	}
	duration() {
		return this.audio?.duration ?? 0;
	}
	hasGraph() {
		return this.graphReady;
	}
	showAirPlayPicker() {
		const audio = this.audio;
		if (audio?.webkitShowPlaybackTargetPicker) {
			audio.webkitShowPlaybackTargetPicker();
			return true;
		}
		return false;
	}
};
var audioEngine = new AudioEngine();
function stripExt(name) {
	return name.replace(/\.[^/.]+$/, "").trim();
}
function fromFileName(name) {
	const base = stripExt(name);
	const parts = base.split(" - ");
	if (parts.length >= 2) return {
		artist: parts[0].trim(),
		title: parts.slice(1).join(" - ").trim()
	};
	return {
		title: base || "Sin título",
		artist: "Artista desconocido"
	};
}
function asNumber(value) {
	if (typeof value === "number" && Number.isFinite(value)) return Math.round(value);
	if (typeof value === "string") {
		const match = value.match(/\d+/);
		if (match) return Number(match[0]);
	}
	if (Array.isArray(value) && value.length > 0) return asNumber(value[0]);
	return null;
}
function firstString(value, fallback) {
	if (typeof value === "string" && value.trim()) return value.trim();
	if (Array.isArray(value) && typeof value[0] === "string" && value[0].trim()) return value[0].trim();
	return fallback;
}
function readDuration(file) {
	return new Promise((resolve) => {
		const audio = document.createElement("audio");
		audio.preload = "metadata";
		const url = URL.createObjectURL(file);
		const finish = (value) => {
			URL.revokeObjectURL(url);
			audio.src = "";
			resolve(Number.isFinite(value) ? value : 0);
		};
		audio.onloadedmetadata = () => finish(audio.duration);
		audio.onerror = () => finish(0);
		window.setTimeout(() => finish(audio.duration || 0), 4e3);
		audio.src = url;
	});
}
async function parseTrackFile(file) {
	const named = fromFileName(file.name);
	const format = formatFromName(file.name, file.type);
	const mimeType = file.type || "audio/mpeg";
	const fallback = {
		title: named.title,
		artist: named.artist,
		album: "Álbum desconocido",
		genre: "",
		year: null,
		duration: 0,
		trackNumber: null,
		format,
		mimeType,
		cover: null
	};
	try {
		const { parseBlob } = await import("../_libs/music-metadata+[...].mjs").then((n) => n.t);
		const parsed = await parseBlob(file);
		const tags = parsed.common;
		const picture = tags.picture?.[0];
		let cover = null;
		if (picture?.data) {
			const bytes = picture.data instanceof Uint8Array ? picture.data : new Uint8Array(picture.data);
			const copy = new Uint8Array(bytes.byteLength);
			copy.set(bytes);
			cover = new Blob([copy], { type: picture.format || "image/jpeg" });
		}
		const duration = parsed.format.duration || await readDuration(file);
		return {
			title: firstString(tags.title, named.title),
			artist: firstString(tags.artist ?? tags.albumartist, named.artist),
			album: firstString(tags.album, "Álbum desconocido"),
			genre: firstString(tags.genre, ""),
			year: asNumber(tags.year),
			duration: Number.isFinite(duration) ? duration : 0,
			trackNumber: asNumber(tags.track?.no),
			format,
			mimeType: parsed.format.codec ? mimeType : mimeType,
			cover
		};
	} catch (error) {
		console.warn(`LUMA: No se pudieron leer metadatos de ${file.name}. Usando fallback.`, error);
		fallback.duration = await readDuration(file);
		return fallback;
	}
}
function writeString(view, offset, value) {
	for (let i = 0; i < value.length; i += 1) view.setUint8(offset + i, value.charCodeAt(i));
}
function encodeWav(samples, sampleRate) {
	const channels = samples.length;
	const length = samples[0]?.length ?? 0;
	const blockAlign = channels * 2;
	const buffer = new ArrayBuffer(44 + length * blockAlign);
	const view = new DataView(buffer);
	writeString(view, 0, "RIFF");
	view.setUint32(4, 36 + length * blockAlign, true);
	writeString(view, 8, "WAVE");
	writeString(view, 12, "fmt ");
	view.setUint32(16, 16, true);
	view.setUint16(20, 1, true);
	view.setUint16(22, channels, true);
	view.setUint32(24, sampleRate, true);
	view.setUint32(28, sampleRate * blockAlign, true);
	view.setUint16(32, blockAlign, true);
	view.setUint16(34, 16, true);
	writeString(view, 36, "data");
	view.setUint32(40, length * blockAlign, true);
	let offset = 44;
	for (let i = 0; i < length; i += 1) for (let c = 0; c < channels; c += 1) {
		const s = Math.max(-1, Math.min(1, samples[c][i] ?? 0));
		view.setInt16(offset, s < 0 ? s * 32768 : s * 32767, true);
		offset += 2;
	}
	return new Blob([buffer], { type: "audio/wav" });
}
function env(t, attack, release, duration) {
	if (t < attack) return t / attack;
	if (t > duration - release) return Math.max(0, (duration - t) / release);
	return 1;
}
var DEMO_SPECS = [
	{
		id: "demo_afterglow",
		title: "Afterglow",
		artist: "Lumen Fields",
		album: "First Light",
		genre: "Ambient",
		year: 2026,
		trackNumber: 1,
		seconds: 18,
		compose: (t) => {
			const a = Math.sin(2 * Math.PI * 146.8 * t) * .18 * env(t, 1.4, 3, 18);
			const b = Math.sin(2 * Math.PI * 220 * t) * .12 * env(t, 2.2, 3, 18);
			const c = Math.sin(2 * Math.PI * 349.2 * t) * .07 * env(t, 3, 2.5, 18);
			const pad = (a + b + c) * (.85 + .15 * Math.sin(t * .4));
			return [pad * .95, pad * 1.05];
		}
	},
	{
		id: "demo_nightdrive",
		title: "Night Drive",
		artist: "Atlas Grey",
		album: "Silverline",
		genre: "Electronic",
		year: 2026,
		trackNumber: 1,
		seconds: 18,
		compose: (t) => {
			const beat = t * 96 / 60;
			const pulse = beat % 1 < .18 ? 1 : .15;
			const bass = Math.sin(2 * Math.PI * 55 * t) * .28 * pulse;
			const hat = (Math.random() * 2 - 1) * .03 * (beat % .5 < .06 ? 1 : .2);
			const lead = Math.sin(2 * Math.PI * 659.25 * t + Math.sin(t * 2)) * .06 * env(t % 4, .05, 1.2, 4);
			const mix = (bass + hat + lead) * env(t, .3, 2, 18);
			return [mix, mix * .92 + lead];
		}
	},
	{
		id: "demo_papermoon",
		title: "Paper Moon",
		artist: "Lumen Fields",
		album: "First Light",
		genre: "Ambient",
		year: 2026,
		trackNumber: 2,
		seconds: 18,
		compose: (t) => {
			const notes = [
				261.63,
				329.63,
				392,
				523.25
			];
			const f = notes[Math.floor(t * .65 % notes.length)];
			const mix = (Math.sin(2 * Math.PI * f * t) * .16 * env(t % 1.5, .02, 1.1, 1.5) + Math.sin(2 * Math.PI * 130.8 * t) * .1) * env(t, .8, 2.5, 18);
			return [mix * 1.05, mix * .9];
		}
	},
	{
		id: "demo_harbor",
		title: "Harbor",
		artist: "Atlas Grey",
		album: "Silverline",
		genre: "Electronic",
		year: 2026,
		trackNumber: 2,
		seconds: 18,
		compose: (t) => {
			const swell = .5 + .5 * Math.sin(t * .35);
			const a = Math.sin(2 * Math.PI * 110 * t) * .2 * swell;
			const b = Math.sin(2 * Math.PI * 164.8 * t) * .08;
			const noise = (Math.random() * 2 - 1) * .02;
			const mix = (a + b + noise) * env(t, 1.6, 3, 18);
			return [mix, mix * .96 + b * .3];
		}
	},
	{
		id: "demo_firstlight",
		title: "First Light",
		artist: "Northroom",
		album: "Paper Hours",
		genre: "Modern Classical",
		year: 2026,
		trackNumber: 1,
		seconds: 18,
		compose: (t) => {
			const seq = [
				174.61,
				220,
				261.63,
				329.63,
				261.63,
				220
			];
			const f = seq[Math.floor(t * 1.4) % seq.length];
			const mix = (Math.sin(2 * Math.PI * f * t) * .14 * env(t % .72, .01, .55, .72) + Math.sin(2 * Math.PI * f * 1.5 * t) * .05) * env(t, .4, 2.2, 18);
			return [mix, mix * 1.04];
		}
	},
	{
		id: "demo_silverline",
		title: "Silverline",
		artist: "Northroom",
		album: "Paper Hours",
		genre: "Modern Classical",
		year: 2026,
		trackNumber: 2,
		seconds: 18,
		compose: (t) => {
			const mix = (Math.sin(2 * Math.PI * 196 * t) * .1 + Math.sin(2 * Math.PI * 246.9 * t) * .08 + Math.sin(2 * Math.PI * 392 * t) * .05 + Math.sin(2 * Math.PI * 1174 * t) * .02 * (.5 + .5 * Math.sin(t * 3))) * env(t, 1.2, 3, 18);
			return [mix * .92, mix * 1.08];
		}
	}
];
function renderDemo(spec) {
	const sampleRate = 22050;
	const length = Math.floor(spec.seconds * sampleRate);
	const left = new Float32Array(length);
	const right = new Float32Array(length);
	for (let i = 0; i < length; i += 1) {
		const t = i / sampleRate;
		const [l, r] = spec.compose(t);
		left[i] = l;
		right[i] = r;
	}
	return encodeWav([left, right], sampleRate);
}
function syncMediaSession(track, isPlaying, position, duration, coverUrl, handlers) {
	if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
	const session = navigator.mediaSession;
	if (!track) {
		session.metadata = null;
		return;
	}
	const artworkSrc = coverUrl || cachedGenerativeCover(`${track.artist}::${track.album}`);
	session.metadata = new MediaMetadata({
		title: track.title,
		artist: track.artist,
		album: track.album,
		artwork: artworkSrc ? [{
			src: artworkSrc,
			sizes: "512x512",
			type: artworkSrc.startsWith("data:") ? "image/jpeg" : "image/jpeg"
		}] : []
	});
	session.playbackState = isPlaying ? "playing" : "paused";
	try {
		session.setPositionState({
			duration: duration || track.duration || 0,
			playbackRate: 1,
			position: Math.min(position, duration || track.duration || 0)
		});
	} catch {}
	const bind = (action, fn) => {
		try {
			session.setActionHandler(action, fn);
		} catch {}
	};
	bind("play", handlers.play);
	bind("pause", handlers.pause);
	bind("previoustrack", handlers.previous);
	bind("nexttrack", handlers.next);
	bind("seekbackward", () => handlers.seek(Math.max(0, position - 10)));
	bind("seekforward", () => handlers.seek(position + 10));
	try {
		session.setActionHandler("seekto", (details) => {
			if (typeof details.seekTime === "number") handlers.seek(details.seekTime);
		});
	} catch {}
}
var SMART = [
	{
		id: "smart_favorites",
		name: "Favoritos",
		description: "Canciones que marcaste con corazón.",
		kind: "favorites"
	},
	{
		id: "smart_recent_added",
		name: "Añadidas recientemente",
		description: "Lo último que importaste.",
		kind: "recent-added"
	},
	{
		id: "smart_most_played",
		name: "Más reproducidas",
		description: "Las que más has escuchado.",
		kind: "most-played"
	},
	{
		id: "smart_recent_played",
		name: "Reproducidas recientemente",
		description: "Tu historial cercano.",
		kind: "recent-played"
	}
];
var sleepTimer = null;
var persistTimer = null;
function smartTrackIds(kind, tracks) {
	switch (kind) {
		case "favorites": return tracks.filter((t) => t.favorite).map((t) => t.id);
		case "recent-added": return [...tracks].sort((a, b) => b.addedAt - a.addedAt).slice(0, 40).map((t) => t.id);
		case "most-played": return [...tracks].filter((t) => t.playCount > 0).sort((a, b) => b.playCount - a.playCount).slice(0, 40).map((t) => t.id);
		case "recent-played": return [...tracks].filter((t) => t.lastPlayedAt).sort((a, b) => (b.lastPlayedAt ?? 0) - (a.lastPlayedAt ?? 0)).slice(0, 40).map((t) => t.id);
		default: return [];
	}
}
function ensureSmartPlaylists(existing) {
	const now = Date.now();
	const next = [...existing];
	for (const spec of SMART) if (!next.some((p) => p.id === spec.id)) next.push({
		id: spec.id,
		name: spec.name,
		description: spec.description,
		trackIds: [],
		createdAt: now,
		updatedAt: now,
		smart: spec.kind
	});
	return next;
}
function shuffleArray(items, keepFirst) {
	const rest = keepFirst ? items.filter((item) => item !== keepFirst) : [...items];
	for (let i = rest.length - 1; i > 0; i -= 1) {
		const j = Math.floor(Math.random() * (i + 1));
		[rest[i], rest[j]] = [rest[j], rest[i]];
	}
	return keepFirst ? [keepFirst, ...rest] : rest;
}
function persistSoon(get) {
	if (persistTimer) window.clearTimeout(persistTimer);
	persistTimer = window.setTimeout(() => {
		const s = get();
		kvSet("session", {
			currentId: s.currentId,
			queue: s.queue,
			index: s.index,
			position: s.currentTime,
			shuffle: s.shuffle,
			repeat: s.repeat,
			volume: s.volume
		});
		kvSet("settings", s.settings);
	}, 400);
}
function applyMedia(get) {
	const s = get();
	const track = s.tracks.find((t) => t.id === s.currentId) ?? null;
	(async () => {
		const cover = track?.hasCover ? await objectUrlForCover(track.id, () => getCover(track.id)) : null;
		syncMediaSession(track, s.isPlaying, s.currentTime, s.duration || track?.duration || 0, cover, {
			play: () => void get().togglePlay(),
			pause: () => void get().togglePlay(),
			next: () => void get().next(),
			previous: () => void get().prev(),
			seek: (time) => get().seek(time)
		});
	})();
}
var useLibraryStore = create((set, get) => ({
	hydrated: false,
	tracks: [],
	playlists: [],
	settings: defaultSettings(),
	filter: "songs",
	sort: "added",
	currentId: null,
	queue: [],
	index: 0,
	isPlaying: false,
	currentTime: 0,
	duration: 0,
	shuffle: false,
	repeat: "off",
	volume: .9,
	showPlayer: false,
	showQueue: false,
	showEq: false,
	showLyrics: false,
	showInfo: false,
	infoTrackId: null,
	showSleep: false,
	context: null,
	playlistPickerFor: null,
	sleepUntil: null,
	sleepEndOfTrack: false,
	importing: false,
	importProgress: {
		done: 0,
		total: 0
	},
	error: null,
	toast: null,
	hydrate: async () => {
		if (typeof window === "undefined") {
			set({ hydrated: true });
			return;
		}
		try {
			audioEngine.attach({
				onTime: (current, duration) => {
					set({
						currentTime: current,
						duration: duration || get().duration
					});
					const { sleepUntil, sleepEndOfTrack, isPlaying } = get();
					if (sleepUntil && Date.now() >= sleepUntil && isPlaying) {
						audioEngine.pause();
						set({
							isPlaying: false,
							sleepUntil: null,
							sleepEndOfTrack: false,
							toast: "Temporizador: reproducción detenida"
						});
					}
					if (sleepEndOfTrack && duration > 0 && duration - current < .35 && isPlaying) {}
				},
				onEnded: () => {
					const { sleepEndOfTrack, repeat } = get();
					if (sleepEndOfTrack) {
						audioEngine.pause();
						set({
							isPlaying: false,
							sleepEndOfTrack: false,
							toast: "Temporizador: fin de la canción"
						});
						return;
					}
					if (repeat === "one") {
						audioEngine.seek(0);
						audioEngine.play();
						return;
					}
					get().next();
				},
				onPlay: () => {
					set({ isPlaying: true });
					applyMedia(get);
				},
				onPause: () => {
					set({ isPlaying: false });
					persistSoon(get);
					applyMedia(get);
				},
				onError: (message) => set({
					error: message,
					isPlaying: false,
					toast: message
				})
			});
			const [tracks, playlists, session, settings] = await Promise.all([
				getAllTracks(),
				getAllPlaylists(),
				kvGet("session"),
				kvGet("settings")
			]);
			const smart = ensureSmartPlaylists(playlists);
			for (const playlist of smart) if (!playlists.some((p) => p.id === playlist.id)) await putPlaylist(playlist);
			const restored = session ?? defaultSession();
			const nextSettings = settings ?? defaultSettings();
			audioEngine.setVolume(restored.volume);
			audioEngine.setEq(nextSettings.eqPreset, nextSettings.eqGains);
			set({
				tracks,
				playlists: smart,
				settings: nextSettings,
				currentId: restored.currentId,
				queue: restored.queue,
				index: restored.index,
				currentTime: restored.position,
				shuffle: restored.shuffle,
				repeat: restored.repeat,
				volume: restored.volume,
				hydrated: true
			});
			if (restored.currentId) {
				const blob = await getAudio(restored.currentId);
				if (blob) await audioEngine.load(blob, restored.position);
				const track = tracks.find((t) => t.id === restored.currentId);
				if (track) set({ duration: track.duration });
				applyMedia(get);
			}
		} catch {
			set({
				hydrated: true,
				toast: "No se pudo restaurar la sesión anterior"
			});
		}
	},
	importFiles: async (files) => {
		const list = [...files].filter((file) => {
			const isAudioType = typeof file.type === "string" && file.type.startsWith("audio/");
			const isSupportedExt = /\.(mp3|m4a|aac|flac|wav|ogg|opus|aiff|aif)$/i.test(file.name || "");
			return isAudioType || isSupportedExt;
		});
		if (list.length === 0) {
			set({ toast: "No se encontraron archivos de audio" });
			return;
		}
		set({
			importing: true,
			importProgress: {
				done: 0,
				total: list.length
			}
		});
		const added = [];
		let failedCount = 0;
		for (let i = 0; i < list.length; i += 1) {
			const file = list[i];
			try {
				const meta = await parseTrackFile(file);
				const id = uniqueId("trk");
				const folder = "webkitRelativePath" in file && file.webkitRelativePath ? file.webkitRelativePath.split("/").slice(0, -1).join("/") || "Importados" : "Importados";
				const track = {
					id,
					title: meta.title,
					artist: meta.artist,
					album: meta.album,
					genre: meta.genre,
					year: meta.year,
					duration: meta.duration,
					trackNumber: meta.trackNumber,
					format: meta.format,
					mimeType: meta.mimeType,
					size: file.size,
					folder,
					fileName: file.name,
					addedAt: Date.now(),
					playCount: 0,
					lastPlayedAt: null,
					favorite: false,
					hasCover: Boolean(meta.cover),
					lyrics: null,
					source: "import"
				};
				await putAudio(id, file);
				if (meta.cover) await putCover(id, meta.cover);
				await putTrack(track);
				added.push(track);
			} catch (e) {
				console.warn(`LUMA: No se pudo importar ${file.name}`, e);
				failedCount += 1;
			}
			set({ importProgress: {
				done: i + 1,
				total: list.length
			} });
		}
		let toastMsg = added.length === 1 ? "Canción añadida a tu biblioteca" : `${added.length} canciones añadidas`;
		if (failedCount > 0) toastMsg = added.length > 0 ? `${added.length} añadidas, ${failedCount} fallaron (formato incompatible)` : `No se pudieron importar los archivos (formato no compatible)`;
		set({
			tracks: [...added, ...get().tracks],
			importing: false,
			toast: toastMsg
		});
		persistSoon(get);
	},
	loadDemos: async () => {
		if (get().tracks.some((t) => t.source === "demo")) {
			set({ toast: "Las piezas de demostración ya están en tu biblioteca" });
			return;
		}
		set({
			importing: true,
			importProgress: {
				done: 0,
				total: DEMO_SPECS.length
			}
		});
		const added = [];
		for (let i = 0; i < DEMO_SPECS.length; i += 1) {
			const spec = DEMO_SPECS[i];
			const blob = renderDemo(spec);
			const track = {
				id: spec.id,
				title: spec.title,
				artist: spec.artist,
				album: spec.album,
				genre: spec.genre,
				year: spec.year,
				duration: spec.seconds,
				trackNumber: spec.trackNumber,
				format: "wav",
				mimeType: "audio/wav",
				size: blob.size,
				folder: "Demos LUMA",
				fileName: `${spec.title}.wav`,
				addedAt: Date.now() - (DEMO_SPECS.length - i) * 1e3,
				playCount: 0,
				lastPlayedAt: null,
				favorite: false,
				hasCover: false,
				lyrics: spec.id === "demo_papermoon" ? "[00:01.00]Quiet rooms and paper light\n[00:06.00]A window holding back the night\n[00:12.00]We keep the low notes close" : null,
				source: "demo"
			};
			await putAudio(spec.id, blob);
			await putTrack(track);
			added.push(track);
			set({ importProgress: {
				done: i + 1,
				total: DEMO_SPECS.length
			} });
		}
		set({
			tracks: [...added, ...get().tracks],
			importing: false,
			toast: "Seis piezas originales añadidas para explorar LUMA"
		});
	},
	playTrack: async (id, queue) => {
		const state = get();
		const track = state.tracks.find((t) => t.id === id);
		if (!track) return;
		const baseQueue = queue && queue.length > 0 ? queue : state.tracks.map((t) => t.id);
		const ordered = queue && queue.length > 0 ? baseQueue : state.shuffle ? shuffleArray(baseQueue, id) : baseQueue;
		const index = Math.max(0, ordered.indexOf(id));
		const blob = await getAudio(id);
		if (!blob) {
			set({ toast: "No se encontró el archivo de audio" });
			return;
		}
		await audioEngine.load(blob, 0);
		audioEngine.setVolume(state.volume);
		await audioEngine.play();
		const nextTrack = {
			...track,
			playCount: track.playCount + 1,
			lastPlayedAt: Date.now()
		};
		await putTrack(nextTrack);
		set({
			currentId: id,
			queue: ordered,
			index,
			isPlaying: true,
			currentTime: 0,
			duration: track.duration,
			tracks: state.tracks.map((t) => t.id === id ? nextTrack : t)
		});
		persistSoon(get);
		applyMedia(get);
	},
	togglePlay: async () => {
		const { currentId, isPlaying, tracks, queue } = get();
		if (!currentId) {
			const first = tracks[0];
			if (first) await get().playTrack(first.id, queue.length ? queue : tracks.map((t) => t.id));
			return;
		}
		if (isPlaying) {
			audioEngine.pause();
			set({ isPlaying: false });
		} else {
			await audioEngine.play();
			set({ isPlaying: true });
		}
		persistSoon(get);
		applyMedia(get);
	},
	next: async () => {
		const { queue, index, repeat, currentId } = get();
		if (queue.length === 0) return;
		let nextIndex = index + 1;
		if (nextIndex >= queue.length) {
			if (repeat === "all") nextIndex = 0;
			else {
				audioEngine.pause();
				set({ isPlaying: false });
				return;
			}
		}
		const id = queue[nextIndex] ?? currentId;
		if (id) await get().playTrack(id, queue);
	},
	prev: async () => {
		const { queue, index, currentTime, currentId } = get();
		if (currentTime > 3) {
			get().seek(0);
			return;
		}
		const id = queue[index <= 0 ? 0 : index - 1] ?? currentId;
		if (id) await get().playTrack(id, queue);
	},
	seek: (time) => {
		audioEngine.seek(time);
		set({ currentTime: time });
		persistSoon(get);
	},
	setVolume: (volume) => {
		audioEngine.setVolume(volume);
		set({ volume });
		persistSoon(get);
	},
	toggleShuffle: () => {
		const { shuffle, queue, currentId } = get();
		const next = !shuffle;
		const ordered = next && currentId ? shuffleArray(queue, currentId) : queue;
		set({
			shuffle: next,
			queue: ordered,
			index: currentId ? Math.max(0, ordered.indexOf(currentId)) : 0
		});
		persistSoon(get);
	},
	cycleRepeat: () => {
		const order = [
			"off",
			"all",
			"one"
		];
		const current = get().repeat;
		const next = order[(order.indexOf(current) + 1) % order.length];
		set({ repeat: next });
		persistSoon(get);
	},
	toggleFavorite: async (id) => {
		const track = get().tracks.find((t) => t.id === id);
		if (!track) return;
		const next = {
			...track,
			favorite: !track.favorite
		};
		await putTrack(next);
		set({
			tracks: get().tracks.map((t) => t.id === id ? next : t),
			toast: next.favorite ? "Añadida a Favoritos" : "Quitada de Favoritos"
		});
	},
	addToQueue: (id) => {
		if (!get().tracks.some((t) => t.id === id)) return;
		const queue = [...get().queue];
		if (queue.length === 0 && get().currentId) queue.push(get().currentId);
		queue.push(id);
		set({
			queue,
			toast: "Añadida a la cola"
		});
		persistSoon(get);
	},
	playNext: (id) => {
		const { queue, index, currentId } = get();
		const nextQueue = [...queue];
		if (nextQueue.length === 0 && currentId) nextQueue.push(currentId);
		nextQueue.splice(index + 1, 0, id);
		set({
			queue: nextQueue,
			toast: "Se reproducirá a continuación"
		});
		persistSoon(get);
	},
	removeFromQueue: (queueIndex) => {
		const queue = [...get().queue];
		if (queueIndex === get().index) return;
		queue.splice(queueIndex, 1);
		set({
			queue,
			index: get().index > queueIndex ? get().index - 1 : get().index
		});
		persistSoon(get);
	},
	reorderQueue: (from, to) => {
		const queue = [...get().queue];
		const [item] = queue.splice(from, 1);
		if (!item) return;
		queue.splice(to, 0, item);
		const currentId = get().currentId;
		set({
			queue,
			index: currentId ? Math.max(0, queue.indexOf(currentId)) : 0
		});
		persistSoon(get);
	},
	playFromQueue: async (queueIndex) => {
		const id = get().queue[queueIndex];
		if (id) await get().playTrack(id, get().queue);
	},
	createPlaylist: async (name, description = "") => {
		const id = uniqueId("pl");
		const playlist = {
			id,
			name: name.trim() || "Nueva playlist",
			description: description.trim(),
			trackIds: [],
			createdAt: Date.now(),
			updatedAt: Date.now(),
			smart: null
		};
		await putPlaylist(playlist);
		set({ playlists: [playlist, ...get().playlists] });
		return id;
	},
	updatePlaylist: async (id, patch) => {
		const current = get().playlists.find((p) => p.id === id);
		if (!current || current.smart) return;
		const next = {
			...current,
			...patch,
			updatedAt: Date.now()
		};
		await putPlaylist(next);
		set({ playlists: get().playlists.map((p) => p.id === id ? next : p) });
	},
	deletePlaylist: async (id) => {
		const current = get().playlists.find((p) => p.id === id);
		if (!current || current.smart) return;
		await deletePlaylistRecord(id);
		set({ playlists: get().playlists.filter((p) => p.id !== id) });
	},
	addToPlaylist: async (playlistId, trackId) => {
		const current = get().playlists.find((p) => p.id === playlistId);
		if (!current || current.smart) return;
		if (current.trackIds.includes(trackId)) {
			set({ toast: "Ya está en esta playlist" });
			return;
		}
		const next = {
			...current,
			trackIds: [...current.trackIds, trackId],
			updatedAt: Date.now()
		};
		await putPlaylist(next);
		set({
			playlists: get().playlists.map((p) => p.id === playlistId ? next : p),
			toast: `Añadida a ${current.name}`
		});
	},
	removeFromPlaylist: async (playlistId, trackId) => {
		const current = get().playlists.find((p) => p.id === playlistId);
		if (!current || current.smart) return;
		const next = {
			...current,
			trackIds: current.trackIds.filter((id) => id !== trackId),
			updatedAt: Date.now()
		};
		await putPlaylist(next);
		set({ playlists: get().playlists.map((p) => p.id === playlistId ? next : p) });
	},
	reorderPlaylist: async (playlistId, from, to) => {
		const current = get().playlists.find((p) => p.id === playlistId);
		if (!current || current.smart) return;
		const trackIds = [...current.trackIds];
		const [item] = trackIds.splice(from, 1);
		if (!item) return;
		trackIds.splice(to, 0, item);
		const next = {
			...current,
			trackIds,
			updatedAt: Date.now()
		};
		await putPlaylist(next);
		set({ playlists: get().playlists.map((p) => p.id === playlistId ? next : p) });
	},
	deleteFromLibrary: async (id) => {
		await deleteTrackRecord(id);
		revokeCoverUrl(id);
		const tracks = get().tracks.filter((t) => t.id !== id);
		const playlists = get().playlists.map((p) => p.smart ? p : {
			...p,
			trackIds: p.trackIds.filter((tid) => tid !== id)
		});
		for (const playlist of playlists) if (!playlist.smart) await putPlaylist(playlist);
		const queue = get().queue.filter((qid) => qid !== id);
		const { index } = get();
		let { currentId, isPlaying } = get();
		if (currentId === id) {
			audioEngine.pause();
			if (queue.length === 0) currentId = null;
			else currentId = queue[Math.min(index, queue.length - 1)] ?? null;
			isPlaying = false;
			if (currentId) await get().playTrack(currentId, queue);
		}
		set({
			tracks,
			playlists,
			queue,
			currentId,
			isPlaying,
			toast: "Eliminada de la biblioteca"
		});
	},
	setLyrics: async (id, lyrics) => {
		const track = get().tracks.find((t) => t.id === id);
		if (!track) return;
		const next = {
			...track,
			lyrics
		};
		await putTrack(next);
		set({ tracks: get().tracks.map((t) => t.id === id ? next : t) });
	},
	setEq: (preset, gains) => {
		const eqGains = gains ?? [...EQ_PRESETS[preset].gains];
		audioEngine.setEq(preset, eqGains);
		set({ settings: {
			...get().settings,
			eqPreset: preset,
			eqGains
		} });
		persistSoon(get);
	},
	setSleep: (minutes) => {
		if (sleepTimer) window.clearTimeout(sleepTimer);
		if (minutes === null) {
			set({
				sleepUntil: null,
				sleepEndOfTrack: false,
				showSleep: false,
				toast: "Temporizador cancelado"
			});
			return;
		}
		if (minutes === "end") {
			set({
				sleepEndOfTrack: true,
				sleepUntil: null,
				showSleep: false,
				toast: "Se detendrá al terminar la canción"
			});
			return;
		}
		const sleepUntil = Date.now() + minutes * 60 * 1e3;
		sleepTimer = window.setTimeout(() => {
			audioEngine.pause();
			set({
				isPlaying: false,
				sleepUntil: null,
				toast: "Temporizador: reproducción detenida"
			});
		}, minutes * 60 * 1e3);
		set({
			sleepUntil,
			sleepEndOfTrack: false,
			showSleep: false,
			toast: `Temporizador: ${minutes} min`
		});
	},
	setFilter: (filter) => set({ filter }),
	setSort: (sort) => set({ sort }),
	openPlayer: () => set({ showPlayer: true }),
	closePlayer: () => set({ showPlayer: false }),
	setShowQueue: (open) => set({ showQueue: open }),
	setShowEq: (open) => set({ showEq: open }),
	setShowLyrics: (open) => set({ showLyrics: open }),
	setShowInfo: (open, trackId) => set({
		showInfo: open,
		infoTrackId: open ? trackId ?? get().infoTrackId ?? get().currentId : null
	}),
	setShowSleep: (open) => set({ showSleep: open }),
	setContext: (context) => set({ context }),
	setPlaylistPickerFor: (id) => set({ playlistPickerFor: id }),
	clearToast: () => set({
		toast: null,
		error: null
	}),
	shareTrack: async (id) => {
		const track = get().tracks.find((t) => t.id === id);
		if (!track) return;
		const text = `${track.title} — ${track.artist}`;
		try {
			if (navigator.share) await navigator.share({
				title: track.title,
				text: `${text} · LUMA Music`
			});
			else if (navigator.clipboard) {
				await navigator.clipboard.writeText(text);
				set({ toast: "Copiado al portapapeles" });
			}
		} catch {}
	}
}));
//#endregion
export { artistKey as a, cn as c, formatTime as d, getCover as f, useLibraryStore as g, smartTrackIds as h, albumKey as i, formatAddedDate as l, objectUrlForCover as m, EQ_PRESETS as n, audioEngine as o, greetingForHour as p, SLEEP_OPTIONS as r, cachedGenerativeCover as s, EQ_BANDS as t, formatBytes as u };
