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
        "absolute inset-0 z-50 flex flex-col bg-bg/95 backdrop-blur-[64px] transition-[transform,opacity] duration-500 ease-out",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0",
      )}
      aria-hidden={!show}
      {...(!show ? { inert: true } : {})}
    >
      <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(circle at 50% 0%, rgba(255,255,255,0.1), transparent 60%)" }} />
      <div className="relative flex items-center justify-between px-5 pt-[max(20px,env(safe-area-inset-top))]">
        <button type="button" className="grid size-10 place-items-center rounded-full bg-surface/50 text-fg hover:bg-surface/80 transition-colors" onClick={close} aria-label="Cerrar">
          <ChevronDown className="size-6" />
        </button>
        <div className="flex flex-col items-center">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted">REPRODUCIENDO</p>
          <p className="text-xs font-medium text-fg mt-0.5">{track.album !== "Álbum desconocido" ? track.album : "SHINE"}</p>
        </div>
        <button type="button" className="grid size-10 place-items-center rounded-full bg-surface/50 text-fg hover:bg-surface/80 transition-colors" onClick={() => setShowInfo(true, track.id)} aria-label="Información">
          <span className="text-xl leading-none font-bold">···</span>
        </button>
      </div>

      <div className="relative mx-auto mt-8 w-[85%] max-w-[360px] aspect-square group">
        <CoverArt track={track} size="hero" rounded="rounded-2xl" spinning={isPlaying} className="w-full h-full object-cover shadow-[0_32px_64px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.05)] transition-transform duration-500 ease-out group-hover:scale-[1.02]" />
      </div>

      <div className="relative mt-auto mb-6 px-8 flex flex-col justify-end flex-1">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div className="min-w-0 flex-1 flex flex-col gap-1">
            <h1 className="truncate font-sans font-semibold tracking-tight text-[1.8rem] text-fg">{track.title}</h1>
            <p className="truncate text-base text-muted/90 font-medium">{track.artist}</p>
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

        <label className="mt-0 block relative">
          <span className="sr-only">Progreso</span>
          <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-1.5 bg-white/10 rounded-full pointer-events-none overflow-hidden">
            <div className="h-full bg-white transition-all duration-100 ease-linear" style={{ width: `${total ? (currentTime / total) * 100 : 0}%` }} />
          </div>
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
            className="w-full relative z-10 h-6 opacity-0 cursor-pointer"
          />
          <span className="mt-1 flex justify-between text-xs font-medium tabular-nums text-muted/80">
            <span>{formatTime(currentTime)}</span>
            <span>-{formatTime(total - currentTime)}</span>
          </span>
        </label>

        <div className="mt-6 mb-2 flex items-center justify-between px-1">
          <button
            type="button"
            className={cn("grid size-12 place-items-center rounded-full transition-colors", shuffle ? "text-accent" : "text-muted hover:bg-white/5")}
            onClick={toggleShuffle}
            aria-label="Aleatorio"
          >
            <Shuffle className="size-5" strokeWidth={2.5} />
          </button>
          <button type="button" className="grid size-16 place-items-center rounded-full text-fg hover:bg-white/5 transition-colors active:scale-95" onClick={() => void prev()} aria-label="Anterior">
            <SkipBack className="size-9 fill-current" strokeWidth={1} />
          </button>
          <button
            type="button"
            className="grid size-[4.5rem] place-items-center rounded-full bg-white text-black pressable shadow-[0_8px_16px_rgba(255,255,255,0.25)] hover:scale-105 transition-transform"
            onClick={() => void togglePlay()}
            aria-label={isPlaying ? "Pausa" : "Reproducir"}
          >
            {isPlaying ? <Pause className="size-8 fill-current" /> : <Play className="size-8 fill-current ml-1" />}
          </button>
          <button type="button" className="grid size-16 place-items-center rounded-full text-fg hover:bg-white/5 transition-colors active:scale-95" onClick={() => void next()} aria-label="Siguiente">
            <SkipForward className="size-9 fill-current" strokeWidth={1} />
          </button>
          <button
            type="button"
            className={cn("grid size-12 place-items-center rounded-full transition-colors", repeat !== "off" ? "text-accent" : "text-muted hover:bg-white/5")}
            onClick={cycleRepeat}
            aria-label="Repetir"
          >
            {repeat === "one" ? <Repeat1 className="size-5" strokeWidth={2.5} /> : <Repeat className="size-5" strokeWidth={2.5} />}
          </button>
        </div>

        <div className="mt-4 mb-[max(20px,env(safe-area-inset-bottom))] flex items-center justify-between px-2 bg-white/5 backdrop-blur-lg rounded-2xl py-2 shadow-inner border border-white/5">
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
