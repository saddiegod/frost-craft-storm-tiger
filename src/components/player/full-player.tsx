import { useRef } from "react";
import {
  ChevronDown,
  Clock3,
  Heart,
  ListMusic,
  Mic2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Share2,
  Shuffle,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
} from "lucide-react";
import { CoverArt } from "@/components/cover-art";
import { useLibraryStore } from "@/lib/store/library-store";
import { formatTime, cn } from "@/lib/utils";
import { audioEngine } from "@/lib/music/audio-engine";

export function FullPlayer() {
  const show = useLibraryStore((s) => s.showPlayer);
  const close = useLibraryStore((s) => s.closePlayer);
  const tracks = useLibraryStore((s) => s.tracks);
  const currentId = useLibraryStore((s) => s.currentId);
  const isPlaying = useLibraryStore((s) => s.isPlaying);
  const currentTime = useLibraryStore((s) => s.currentTime);
  const duration = useLibraryStore((s) => s.duration);
  const shuffle = useLibraryStore((s) => s.shuffle);
  const repeat = useLibraryStore((s) => s.repeat);
  const volume = useLibraryStore((s) => s.volume);
  const togglePlay = useLibraryStore((s) => s.togglePlay);
  const next = useLibraryStore((s) => s.next);
  const prev = useLibraryStore((s) => s.prev);
  const seek = useLibraryStore((s) => s.seek);
  const setVolume = useLibraryStore((s) => s.setVolume);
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
  const dragging = useRef(false);

  if (!track) return null;
  const total = duration || track.duration || 0;

  return (
    <div
      className={cn(
        "absolute inset-0 z-50 flex flex-col bg-bg transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0",
      )}
      aria-hidden={!show}
      {...(!show ? { inert: true } : {})}
    >
      <div className="absolute inset-0 opacity-40" style={{ background: "radial-gradient(ellipse at 50% 0%, rgb(197 208 212 / 0.16), transparent 55%)" }} />
      <div className="relative flex items-center justify-between px-3 pt-[max(12px,env(safe-area-inset-top))]">
        <button type="button" className="grid size-11 place-items-center rounded-full text-fg" onClick={close} aria-label="Cerrar">
          <ChevronDown className="size-6" />
        </button>
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted">En reproducción</p>
        <button type="button" className="grid size-11 place-items-center rounded-full text-fg" onClick={() => setShowInfo(true, track.id)} aria-label="Información">
          <span className="text-lg leading-none">···</span>
        </button>
      </div>

      <div className="relative mx-auto mt-4 w-[78%] max-w-[320px]">
        <CoverArt track={track} size="hero" rounded="rounded-lg" spinning={isPlaying} className="shadow-[0_24px_60px_rgb(0_0_0/0.45)]" />
      </div>

      <div className="relative mt-7 px-6">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-display text-[1.75rem] leading-tight text-fg">{track.title}</h1>
            <p className="mt-1 truncate text-sm text-muted">{track.artist}</p>
          </div>
          <button
            type="button"
            className={cn("grid size-11 place-items-center rounded-full", track.favorite ? "text-heart" : "text-muted")}
            onClick={() => void toggleFavorite(track.id)}
            aria-label="Favorito"
          >
            <Heart className={cn("size-5", track.favorite && "fill-current")} />
          </button>
        </div>

        <label className="mt-6 block">
          <span className="sr-only">Progreso</span>
          <input
            type="range"
            min={0}
            max={total || 1}
            step={0.1}
            value={Math.min(currentTime, total)}
            onPointerDown={() => {
              dragging.current = true;
            }}
            onPointerUp={(event) => {
              dragging.current = false;
              seek(Number(event.currentTarget.value));
            }}
            onChange={(event) => {
              if (dragging.current) seek(Number(event.target.value));
            }}
            className="h-1 w-full cursor-pointer appearance-none rounded-full bg-fg/15 accent-accent"
          />
          <span className="mt-2 flex justify-between text-[11px] tabular-nums text-muted">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(total)}</span>
          </span>
        </label>

        <div className="mt-4 flex items-center justify-between px-2">
          <button
            type="button"
            className={cn("grid size-11 place-items-center rounded-full", shuffle ? "text-accent" : "text-muted")}
            onClick={toggleShuffle}
            aria-label="Aleatorio"
          >
            <Shuffle className="size-5" />
          </button>
          <button type="button" className="grid size-14 place-items-center rounded-full text-fg" onClick={() => void prev()} aria-label="Anterior">
            <SkipBack className="size-7 fill-current" />
          </button>
          <button
            type="button"
            className="grid size-16 place-items-center rounded-full bg-accent text-accent-fg pressable"
            onClick={() => void togglePlay()}
            aria-label={isPlaying ? "Pausa" : "Reproducir"}
          >
            {isPlaying ? <Pause className="size-7 fill-current" /> : <Play className="size-7 fill-current ml-0.5" />}
          </button>
          <button type="button" className="grid size-14 place-items-center rounded-full text-fg" onClick={() => void next()} aria-label="Siguiente">
            <SkipForward className="size-7 fill-current" />
          </button>
          <button
            type="button"
            className={cn("grid size-11 place-items-center rounded-full", repeat !== "off" ? "text-accent" : "text-muted")}
            onClick={cycleRepeat}
            aria-label="Repetir"
          >
            {repeat === "one" ? <Repeat1 className="size-5" /> : <Repeat className="size-5" />}
          </button>
        </div>

        <label className="mt-5 flex items-center gap-3">
          <span className="sr-only">Volumen</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(event) => setVolume(Number(event.target.value))}
            className="h-1 w-full appearance-none rounded-full bg-fg/15 accent-accent"
          />
        </label>

        <div className="mt-4 mb-[max(16px,env(safe-area-inset-bottom))] grid grid-cols-5 gap-1">
          <IconAction icon={ListMusic} label="Cola" onClick={() => setShowQueue(true)} />
          <IconAction icon={Mic2} label="Letra" onClick={() => setShowLyrics(true)} />
          <IconAction icon={SlidersHorizontal} label="EQ" onClick={() => setShowEq(true)} />
          <IconAction icon={Clock3} label="Timer" onClick={() => setShowSleep(true)} />
          <IconAction
            icon={Share2}
            label="AirPlay"
            onClick={() => {
              if (!audioEngine.showAirPlayPicker()) void shareTrack(track.id);
            }}
          />
        </div>
      </div>
    </div>
  );
}

function IconAction({
  icon: Icon,
  label,
  onClick,
}: {
  icon: typeof ListMusic;
  label: string;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className="flex flex-col items-center gap-1 py-2 text-muted">
      <Icon className="size-5" />
      <span className="text-[10px] tracking-wide">{label}</span>
    </button>
  );
}
