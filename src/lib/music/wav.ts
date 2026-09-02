function writeString(view: DataView, offset: number, value: string) {
  for (let i = 0; i < value.length; i += 1) {
    view.setUint8(offset + i, value.charCodeAt(i));
  }
}

export function encodeWav(samples: Float32Array[], sampleRate: number): Blob {
  const channels = samples.length;
  const length = samples[0]?.length ?? 0;
  const bytesPerSample = 2;
  const blockAlign = channels * bytesPerSample;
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
  for (let i = 0; i < length; i += 1) {
    for (let c = 0; c < channels; c += 1) {
      const s = Math.max(-1, Math.min(1, samples[c]![i] ?? 0));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([buffer], { type: "audio/wav" });
}

function env(t: number, attack: number, release: number, duration: number): number {
  if (t < attack) return t / attack;
  if (t > duration - release) return Math.max(0, (duration - t) / release);
  return 1;
}

export type DemoSpec = {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  year: number;
  trackNumber: number;
  seconds: number;
  compose: (t: number) => [number, number];
};

export const DEMO_SPECS: DemoSpec[] = [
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
      const a = Math.sin(2 * Math.PI * 146.8 * t) * 0.18 * env(t, 1.4, 3, 18);
      const b = Math.sin(2 * Math.PI * 220 * t) * 0.12 * env(t, 2.2, 3, 18);
      const c = Math.sin(2 * Math.PI * 349.2 * t) * 0.07 * env(t, 3, 2.5, 18);
      const pad = (a + b + c) * (0.85 + 0.15 * Math.sin(t * 0.4));
      return [pad * 0.95, pad * 1.05];
    },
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
      const bpm = 96;
      const beat = (t * bpm) / 60;
      const pulse = beat % 1 < 0.18 ? 1 : 0.15;
      const bass = Math.sin(2 * Math.PI * 55 * t) * 0.28 * pulse;
      const hat = (Math.random() * 2 - 1) * 0.03 * (beat % 0.5 < 0.06 ? 1 : 0.2);
      const lead = Math.sin(2 * Math.PI * 659.25 * t + Math.sin(t * 2)) * 0.06 * env(t % 4, 0.05, 1.2, 4);
      const mix = (bass + hat + lead) * env(t, 0.3, 2, 18);
      return [mix, mix * 0.92 + lead];
    },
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
      const notes = [261.63, 329.63, 392.0, 523.25];
      const idx = Math.floor((t * 0.65) % notes.length);
      const f = notes[idx]!;
      const tone = Math.sin(2 * Math.PI * f * t) * 0.16 * env(t % 1.5, 0.02, 1.1, 1.5);
      const low = Math.sin(2 * Math.PI * 130.8 * t) * 0.1;
      const mix = (tone + low) * env(t, 0.8, 2.5, 18);
      return [mix * 1.05, mix * 0.9];
    },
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
      const swell = 0.5 + 0.5 * Math.sin(t * 0.35);
      const a = Math.sin(2 * Math.PI * 110 * t) * 0.2 * swell;
      const b = Math.sin(2 * Math.PI * 164.8 * t) * 0.08;
      const noise = (Math.random() * 2 - 1) * 0.02;
      const mix = (a + b + noise) * env(t, 1.6, 3, 18);
      return [mix, mix * 0.96 + b * 0.3];
    },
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
      const seq = [174.61, 220, 261.63, 329.63, 261.63, 220];
      const step = Math.floor(t * 1.4) % seq.length;
      const f = seq[step]!;
      const tone = Math.sin(2 * Math.PI * f * t) * 0.14 * env(t % 0.72, 0.01, 0.55, 0.72);
      const fifth = Math.sin(2 * Math.PI * f * 1.5 * t) * 0.05;
      const mix = (tone + fifth) * env(t, 0.4, 2.2, 18);
      return [mix, mix * 1.04];
    },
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
      const pad =
        Math.sin(2 * Math.PI * 196 * t) * 0.1 +
        Math.sin(2 * Math.PI * 246.9 * t) * 0.08 +
        Math.sin(2 * Math.PI * 392 * t) * 0.05;
      const sparkle = Math.sin(2 * Math.PI * 1174 * t) * 0.02 * (0.5 + 0.5 * Math.sin(t * 3));
      const mix = (pad + sparkle) * env(t, 1.2, 3, 18);
      return [mix * 0.92, mix * 1.08];
    },
  },
];

export function renderDemo(spec: DemoSpec): Blob {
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
