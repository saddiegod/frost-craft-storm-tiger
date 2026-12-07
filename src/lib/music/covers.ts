import { hashString } from "@/lib/utils";

const PALETTES = [
  ["#1b1d22", "#3d4650", "#c5d0d4"],
  ["#16141a", "#4a3f46", "#e2cfc6"],
  ["#12151a", "#2c4a4e", "#8fb3b0"],
  ["#17120f", "#5a3a32", "#d7b7a5"],
  ["#101218", "#24344a", "#9bb0c9"],
  ["#14110f", "#3f372c", "#cfc3ae"],
  ["#101413", "#2b4038", "#b7c9b6"],
  ["#161318", "#46364a", "#d4c2d0"],
];

export function coverSeed(artist: string, album: string): string {
  return `${artist}::${album}`;
}

export function generativeCoverDataUrl(seed: string, size = 400): string {
  if (typeof document === "undefined") return "";
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const h = hashString(seed || "shine");
  const palette = PALETTES[h % PALETTES.length]!;
  ctx.fillStyle = palette[0]!;
  ctx.fillRect(0, 0, size, size);

  const rng = mulberry(h);
  for (let i = 0; i < 3; i += 1) {
    const x = rng() * size;
    const y = rng() * size;
    const r = size * (0.28 + rng() * 0.42);
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, withAlpha(palette[1 + (i % 2)]!, 0.72));
    gradient.addColorStop(1, withAlpha(palette[0]!, 0));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  ctx.strokeStyle = withAlpha("#f3f1ec", 0.16);
  ctx.lineWidth = Math.max(1, size * 0.006);
  ctx.beginPath();
  ctx.arc(size * 0.72, size * 0.28, size * 0.18, 0, Math.PI * 1.4);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(size * 0.12, size * 0.78);
  ctx.lineTo(size * 0.88, size * 0.78);
  ctx.strokeStyle = withAlpha("#f3f1ec", 0.1);
  ctx.stroke();

  const letter = (seed.split("::")[1] || seed || "L").trim().charAt(0).toUpperCase() || "L";
  ctx.fillStyle = withAlpha("#f3f1ec", 0.88);
  ctx.font = `500 ${Math.round(size * 0.28)}px "Fraunces", serif`;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(letter, size * 0.12, size * 0.72);

  return canvas.toDataURL("image/jpeg", 0.86);
}

function mulberry(seed: number) {
  let t = seed || 1;
  return () => {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function withAlpha(hex: string, alpha: number): string {
  const n = hex.replace("#", "");
  const r = Number.parseInt(n.slice(0, 2), 16);
  const g = Number.parseInt(n.slice(2, 4), 16);
  const b = Number.parseInt(n.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const urlCache = new Map<string, string>();
const generativeCache = new Map<string, string>();

export async function objectUrlForCover(id: string, loader: () => Promise<Blob | undefined>): Promise<string | null> {
  const cached = urlCache.get(id);
  if (cached) return cached;
  const blob = await loader();
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  const concurrent = urlCache.get(id);
  if (concurrent) { URL.revokeObjectURL(url); return concurrent; }
  urlCache.set(id, url);
  if (urlCache.size > 20) revokeCoverUrl(urlCache.keys().next().value!);
  return url;
}

export function revokeCoverUrl(id: string) {
  const url = urlCache.get(id);
  if (url) {
    URL.revokeObjectURL(url);
    urlCache.delete(id);
  }
}

export function cachedGenerativeCover(seed: string): string {
  const hit = generativeCache.get(seed);
  if (hit) return hit;
  const url = generativeCoverDataUrl(seed, 160);
  if (url) {
    generativeCache.set(seed, url);
    if (generativeCache.size > 192) generativeCache.delete(generativeCache.keys().next().value!);
  }
  return url;
}
