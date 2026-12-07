import { TimelineTools } from "./timeline-tools";
import { useState, useSyncExternalStore, type CSSProperties } from "react";
import { useSwipe } from "./use-swipe";
import { useCoverColor } from "./use-cover-color";
import { Progress } from "./progress";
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
import { cn } from "@/lib/utils";
import { supportsEqualizer } from "@/lib/music/audio-engine";

const desktopQuery = "(min-width: 1000px)";
function subscribeDesktop(listener: () => void) {
  const query = window.matchMedia(desktopQuery);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

export function FullPlayer() {
  const [tools, setTools] = useState(false);
  const desktop = useSyncExternalStore(subscribeDesktop, () => window.matchMedia(desktopQuery).matches, () => false);

  const overlay = useLibraryStore((s) => s.showPlayer);
  const show = desktop || overlay;
  const close = useLibraryStore((s) => s.closePlayer);
  const tracks = useLibraryStore((s) => s.tracks);
  const currentId = useLibraryStore((s) => s.currentId);
  const playbackStatus = useLibraryStore((s) => s.playbackStatus);
  const isPlaying = useLibraryStore((s) => s.isPlaying);
  const shuffle = useLibraryStore((s) => s.shuffle);
  const repeat = useLibraryStore((s) => s.repeat);
  const togglePlay = useLibraryStore((s) => s.togglePlay);
  const next = useLibraryStore((s) => s.next);
  const prev = useLibraryStore((s) => s.prev);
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

  const tone = useCoverColor(track);
  const swipe = useSwipe("y", (delta) => { if (delta > 0) close(); });
  if (!track) return null;

  return (
    <div
      className={cn(
        "shine-full absolute inset-0 z-50 flex flex-col overflow-y-auto shine-player transition-[transform,opacity] duration-500 ease-out",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0",
      )}
      style={{ "--cover-tone": tone } as CSSProperties}
      aria-hidden={!show}
      {...(!show ? { inert: true } : {})}
    >
      <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(circle at 50% 0%, rgba(255,255,255,0.1), transparent 60%)" }} />
      <div {...swipe} className="touch-none relative flex items-center justify-between px-5 pt-[max(20px,env(safe-area-inset-top))]">
        <button type="button" className="grid size-10 place-items-center rounded-full bg-surface/50 text-fg hover:bg-surface/80 transition-colors" onClick={close} aria-label="Cerrar">
          <ChevronDown className="size-6" />
        </button>
        <div className="flex flex-col items-center">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted">{isPlaying ? "REPRODUCIENDO" : playbackStatus === "loading" || playbackStatus === "waiting" ? "CARGANDO…" : playbackStatus === "interrupted" ? "INTERRUMPIDA" : "EN PAUSA"}</p>
          <p className="text-xs font-medium text-fg mt-0.5">{track.album !== "Álbum desconocido" ? track.album : "SHINE"}</p>
        </div>
        <button type="button" className="grid size-10 place-items-center rounded-full bg-surface/50 text-fg hover:bg-surface/80 transition-colors" onClick={() => setShowInfo(true, track.id)} aria-label="Información">
          <span className="text-xl leading-none font-bold">···</span>
        </button>
      </div>

      <div {...swipe} className="touch-none relative mx-auto mt-5 w-[min(84%,42dvh)] shrink-0 max-w-[360px] aspect-square group">
        <CoverArt track={track} size="hero" rounded="rounded-2xl" spinning={isPlaying} className={cn("w-full h-full object-cover shadow-card transition-transform duration-500 ease-out", !isPlaying && "scale-90")} />
      </div>

      <div className="relative mt-auto px-5 pt-5 flex flex-col justify-end flex-1">
        <div className="flex items-center justify-between gap-4 mb-3">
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

        <Progress key={track.id} waveform={track.waveform} />

        <div className="mt-2 mb-1 flex items-center justify-between px-1">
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
            className="grid size-[4.5rem] place-items-center rounded-full bg-accent text-black pressable shadow-[0_8px_28px_rgba(255,140,68,0.24)] hover:scale-105 transition-transform"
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

        <div className="mt-2 mb-[max(8px,env(safe-area-inset-bottom))] flex items-center justify-between px-2 bg-white/5 backdrop-blur-lg rounded-2xl py-2 shadow-inner border border-white/5">
          <IconAction icon={ListMusic} label="Cola" onClick={() => setShowQueue(true)} />
          <details className="min-w-0 flex-1 text-right"><summary className="inline-flex min-h-11 cursor-pointer items-center px-3 text-sm text-muted">Más</summary><div className="flex flex-wrap justify-end gap-3 px-2">
          <IconAction icon={Mic2} label="Letra" onClick={() => setShowLyrics(true)} />
          {supportsEqualizer() ? <IconAction icon={SlidersHorizontal} label="EQ" onClick={() => setShowEq(true)} /> : null}
          <IconAction icon={SlidersHorizontal} label="Pista" onClick={() => setTools(true)} />
          <IconAction icon={Clock3} label="Timer" onClick={() => setShowSleep(true)} />
          <IconAction
            icon={Share2}
            label="Compartir"
            onClick={() => {
              void shareTrack(track.id);
            }}
          />
          </div></details>
        </div>
      </div>
      {tools && <TimelineTools key={track.id} track={track} open={tools} close={() => setTools(false)} />}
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
