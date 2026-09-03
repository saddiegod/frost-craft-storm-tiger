import { EQ_BANDS, EQ_PRESETS, type EqPresetId } from "./types";

type EngineCallbacks = {
  onTime: (current: number, duration: number) => void;
  onEnded: () => void;
  onPlay: () => void;
  onPause: () => void;
  onError: (message: string) => void;
};

class AudioEngine {
  private audio: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private source: MediaElementAudioSourceNode | null = null;
  private filters: BiquadFilterNode[] = [];
  private gain: GainNode | null = null;
  private objectUrl: string | null = null;
  private graphReady = false;
  private bypassed = false;
  private callbacks: EngineCallbacks | null = null;
  private volume = 0.9;
  private gains = [...EQ_PRESETS.flat.gains];

  attach(callbacks: EngineCallbacks) {
    this.callbacks = callbacks;
    this.ensureAudio();
  }

  private ensureAudio(): HTMLAudioElement {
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

  private async ensureGraph() {
    const audio = this.ensureAudio();
    if (this.graphReady || this.bypassed) {
      if (this.ctx?.state === "suspended") await this.ctx.resume();
      return;
    }
    // Mobile Safari kills background playback when Web Audio API graph is active
    if (typeof navigator !== "undefined" && /iPhone|iPad|iPod/i.test(navigator.userAgent)) {
      this.bypassed = true;
      return;
    }
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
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
      source.connect(filters[0]!);
      for (let i = 0; i < filters.length - 1; i += 1) {
        filters[i]!.connect(filters[i + 1]!);
      }
      filters[filters.length - 1]!.connect(gain);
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

  get element(): HTMLAudioElement {
    return this.ensureAudio();
  }

  async load(blob: Blob, startAt = 0) {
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

  seek(seconds: number) {
    if (!this.audio) return;
    this.audio.currentTime = Math.max(0, seconds);
  }

  setVolume(value: number) {
    this.volume = Math.min(1, Math.max(0, value));
    if (this.gain) this.gain.gain.value = this.volume;
    if (this.audio) this.audio.volume = this.graphReady ? 1 : this.volume;
  }

  setEq(preset: EqPresetId, custom?: number[]) {
    this.gains = custom ?? [...EQ_PRESETS[preset].gains];
    this.filters.forEach((filter, i) => {
      filter.gain.value = this.gains[i] ?? 0;
    });
  }

  currentTime(): number {
    return this.audio?.currentTime ?? 0;
  }

  duration(): number {
    return this.audio?.duration ?? 0;
  }

  hasGraph(): boolean {
    return this.graphReady;
  }

  showAirPlayPicker(): boolean {
    const audio = this.audio as HTMLAudioElement & {
      webkitShowPlaybackTargetPicker?: () => void;
    };
    if (audio?.webkitShowPlaybackTargetPicker) {
      audio.webkitShowPlaybackTargetPicker();
      return true;
    }
    return false;
  }
}

export const audioEngine = new AudioEngine();
