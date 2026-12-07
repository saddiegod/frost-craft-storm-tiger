import { EQ_BANDS, EQ_PRESETS, type EqPresetId } from "./types.ts";

type Deck = { audio: HTMLAudioElement; source: MediaElementAudioSourceNode; fade: GainNode; url?: string };

type EngineCallbacks = {
  onTime: (current: number, duration: number) => void;
  onEnded: () => void;
  onPlay: () => void;
  onPause: () => void;
  onError: (message: string, code?: string) => void;
  onWaiting?: () => void;
  onCanPlay?: () => void;
};

// iOS can suspend a Web Audio graph even when an audio element could keep playing.
export function supportsEqualizer(): boolean {
  return typeof window !== "undefined" && !!window.AudioContext &&
    !(/iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
}

export class AudioEngine {
  private audio: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private deck: Deck | null = null;
  private outgoing: Deck | null = null;
  private fadeTimer: ReturnType<typeof setTimeout> | undefined;
  private filters: BiquadFilterNode[] = [];
  private gain: GainNode | null = null;
  private loadVersion = 0;
  private resumeAt = 0;
  private objectUrl: string | null = null;
  private graphReady = false;
  private callbacks: EngineCallbacks | null = null;
  private volume = 0.9;
  private gains = [...EQ_PRESETS.flat.gains];

  attach(callbacks: EngineCallbacks) {
    this.callbacks = callbacks;
    this.ensureAudio();
  }

  private ensureAudio(): HTMLAudioElement {
    if (this.audio) return this.audio;
    this.audio = this.createAudio();
    return this.audio;
  }

  private createAudio(): HTMLAudioElement {
    const audio = document.createElement("audio");
    audio.preload = "auto";
    audio.setAttribute("playsinline", "true");
    audio.setAttribute("webkit-playsinline", "true");
    audio.crossOrigin = "anonymous";
    audio.addEventListener("timeupdate", () => {
      if (this.audio === audio) this.callbacks?.onTime(audio.currentTime, this.duration());
    });
    const syncMetadata = () => {
      if (this.audio !== audio || audio.readyState < 1) return;
      if (this.resumeAt && this.duration()) {
        const time = this.resumeAt;
        this.resumeAt = 0;
        this.seek(time);
      }
      if (this.audio === audio) this.callbacks?.onTime(audio.currentTime, this.duration());
    };
    audio.addEventListener("loadedmetadata", syncMetadata);
    audio.addEventListener("durationchange", syncMetadata);
    audio.addEventListener("ended", () => { if (this.audio === audio) this.callbacks?.onEnded(); });
    audio.addEventListener("playing", () => {
      if (this.audio === audio && !audio.paused && !audio.ended) this.callbacks?.onPlay();
    });
    for (const event of ["waiting", "stalled"]) audio.addEventListener(event, () => {
      if (this.audio === audio && !audio.paused && !audio.ended && audio.readyState < 3) this.callbacks?.onWaiting?.();
    });
    audio.addEventListener("canplay", () => { if (this.audio === audio) this.callbacks?.onCanPlay?.(); });
    audio.addEventListener("pause", () => { if (this.audio === audio && audio.paused) this.callbacks?.onPause(); });
    audio.addEventListener("error", () => {
      if (this.audio !== audio || !audio.error) return;
      const code = audio.error.code;
      this.callbacks?.onError(code === 4 ? "Formato incompatible o archivo ilegible." :
        code === 3 ? "El navegador no pudo decodificar el archivo." : "No se pudo cargar el audio.", "media-" + code);
    });
    return audio;
  }

  private async ensureGraph() {
    const audio = this.ensureAudio();
    if (this.graphReady) {
      if (this.ctx?.state === "suspended") await this.ctx.resume();
      return;
    }
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();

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

      for (let i = 0; i < filters.length - 1; i += 1) {
        filters[i]!.connect(filters[i + 1]!);
      }
      filters[filters.length - 1]!.connect(gain);
      gain.connect(ctx.destination);
      this.ctx = ctx;
      this.deck = this.connectDeck(audio, ctx, filters[0]!);
      audio.volume = 1;
      this.gain = gain;
      this.filters = filters;
      this.graphReady = true;
      if (ctx.state === "suspended") await ctx.resume();
    } catch {
      this.graphReady = false;
    }
  }

  private connectDeck(audio: HTMLAudioElement, ctx: AudioContext, filter: AudioNode): Deck {
    const source = ctx.createMediaElementSource(audio);
    const fade = ctx.createGain();
    source.connect(fade).connect(filter);
    return { audio, source, fade };
  }

  private releaseDeck(deck: Deck) {
    deck.audio.pause();
    deck.audio.removeAttribute("src");
    deck.audio.load();
    deck.source.disconnect();
    deck.fade.disconnect();
    if (deck.url) URL.revokeObjectURL(deck.url);
  }

  private clearFade() {
    clearTimeout(this.fadeTimer);
    if (this.outgoing) this.releaseDeck(this.outgoing);
    this.outgoing = null;
    if (this.deck && this.ctx) {
      this.deck.fade.gain.cancelScheduledValues(this.ctx.currentTime);
      this.deck.fade.gain.setValueAtTime(1, this.ctx.currentTime);
    }
  }

  async crossfade(blob: Blob, seconds: number, isCurrent: () => boolean): Promise<boolean> {
    const ctx = this.ctx;
    const old = this.deck;
    const input = this.filters[0];
    if (!ctx || !old || !input || ctx.state !== "running" || old.audio.paused || this.outgoing) return false;
    const version = this.loadVersion;
    const audio = this.createAudio();
    const incoming = this.connectDeck(audio, ctx, input);
    incoming.fade.gain.value = 0;
    incoming.url = URL.createObjectURL(blob);
    audio.src = incoming.url;
    audio.playbackRate = old.audio.playbackRate;
    try { await audio.play(); } catch { this.releaseDeck(incoming); return false; }
    if (!isCurrent() || version !== this.loadVersion || old.audio.paused) {
      this.releaseDeck(incoming);
      return false;
    }
    old.url = this.objectUrl ?? undefined;
    this.objectUrl = incoming.url;
    this.loadVersion += 1;
    this.resumeAt = 0;
    this.audio = audio;
    this.deck = incoming;
    this.outgoing = old;
    const start = ctx.currentTime;
    const remaining = (old.audio.duration - old.audio.currentTime) / old.audio.playbackRate;
    const end = start + Math.max(.05, Math.min(seconds, remaining));
    old.fade.gain.setValueAtTime(1, start);
    old.fade.gain.linearRampToValueAtTime(0, end);
    incoming.fade.gain.setValueAtTime(0, start);
    incoming.fade.gain.linearRampToValueAtTime(1, end);
    this.fadeTimer = setTimeout(() => this.clearFade(), (end - start) * 1000 + 30);
    return true;
  }

  get element(): HTMLAudioElement {
    return this.ensureAudio();
  }

  load(blob: Blob, startAt = 0) {
    this.clearFade();
    const audio = this.ensureAudio();
    this.loadVersion += 1;
    this.resumeAt = Number.isFinite(startAt) && startAt > 0 ? startAt : 0;
    const previousUrl = this.objectUrl;
    this.objectUrl = URL.createObjectURL(blob);
    audio.src = this.objectUrl;
    if (previousUrl) URL.revokeObjectURL(previousUrl);
    audio.load();
  }

  async play() {
    const audio = this.ensureAudio();
    const version = this.loadVersion;
    if (supportsEqualizer() && (this.graphReady || this.gains.some(Boolean))) void this.ensureGraph().catch(() => {});
    try {
      await audio.play();
      return version === this.loadVersion && !audio.paused;
    } catch (error) {
      if (version !== this.loadVersion) return false;
      const name = error instanceof Error ? error.name : "UnknownError";
      if (name !== "AbortError" && !audio.error) this.callbacks?.onError(
        name === "NotAllowedError" ? "El sistema pausó el audio. Toca Reproducir para continuar." : "No se pudo iniciar la reproducción.", name);
      return false;
    }
  }

  enableGraph() {
    if (supportsEqualizer()) void this.ensureGraph().catch(() => {});
  }

  pause() {
    this.clearFade();
    this.audio?.pause();
  }

  seek(seconds: number) {
    const duration = this.duration();
    if (!this.audio || !duration || !Number.isFinite(seconds)) return undefined;
    const time = Math.min(duration, Math.max(0, seconds));
    this.clearFade();
    try { this.audio.currentTime = time; return time; } catch { return undefined; }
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

  setSpeed(speed: number) {
    if (Number.isFinite(speed)) this.ensureAudio().playbackRate = Math.min(2, Math.max(0.5, speed));
  }

  currentTime(): number {
    return this.audio?.currentTime ?? 0;
  }

  duration(): number {
    const duration = this.audio?.duration ?? 0;
    return Number.isFinite(duration) && duration > 0 ? duration : 0;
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
