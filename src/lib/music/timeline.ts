export type Loop = { start: number; end: number | null };

export function loopTarget(loop: Loop | null, time: number): number | undefined {
  if (!loop || loop.end === null || time < loop.end) return undefined;
  return loop.start;
}

export function peaks(samples: Float32Array, count = 80): number[] {
  if (!samples.length) return [];
  return Array.from({ length: count }, (_, index) => {
    const start = Math.floor(index * samples.length / count);
    const end = Math.floor((index + 1) * samples.length / count);
    let value = 0;
    for (let i = start; i < end; i += 1) value = Math.max(value, Math.abs(samples[i] ?? 0));
    return Math.min(1, value);
  });
}

export async function readWaveform(file: Blob, duration: number): Promise<number[] | undefined> {
  // Bound decoded memory on phones. Long mixes and unsupported codecs retain a usable plain slider.
  if (typeof OfflineAudioContext === "undefined" || file.size > 24_000_000 || duration <= 0 || duration > 600) return;
  try {
    const context = new OfflineAudioContext(1, 1, 8000);
    const audio = await context.decodeAudioData(await file.arrayBuffer());
    const channels = Array.from({ length: audio.numberOfChannels }, (_, channel) => peaks(audio.getChannelData(channel)));
    return channels[0]?.map((_, i) => Math.max(...channels.map((channel) => channel[i] ?? 0)));
  } catch {
    return undefined;
  }
}
