import { useNavigate } from "@tanstack/react-router";
import { Film } from "lucide-react";
import { useVideoSession } from "@/lib/store/video-session";
import { videoTitle } from "./video-library";
import { useSwipe } from "./use-swipe";
import { Progress } from "./progress";
import { Heart, Pause, Play } from "lucide-react";
import { CoverArt } from "@/components/cover-art";
import { useLibraryStore } from "@/lib/store/library-store";
import { cn } from "@/lib/utils";

export function MiniPlayer() {
  const track = useLibraryStore((s) => s.tracks.find((t) => t.id === s.currentId));
  const status = useLibraryStore((s) => s.playbackStatus);
  const fromRadio = useLibraryStore((s) => s.radioTrack);
  const isPlaying = useLibraryStore((s) => s.isPlaying);
  const togglePlay = useLibraryStore((s) => s.togglePlay);
  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
  const openPlayer = useLibraryStore((s) => s.openPlayer);
  const busy = status === "loading" || status === "waiting";
  const swipe = useSwipe("x", (delta) => {
    const state = useLibraryStore.getState();
    void (delta < 0 ? state.next() : state.prev());
  });
  const videoSelected = useVideoSession((s) => s.selected);
  const videoPlaying = useVideoSession((s) => s.playing);
  const videoAudio = useVideoSession((s) => s.audioOnly);
  const navigate = useNavigate();
  if (videoSelected) return (
    <div className="shine-mini shine-video-mini pointer-events-none absolute inset-x-0 z-40 px-2 pb-2">
      <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-white/10 bg-surface px-3 py-2">
        <button type="button" className="flex min-h-11 min-w-0 flex-1 items-center gap-3 text-left" onClick={() => void navigate({ to: "/videos" })}>
          <Film className="shrink-0 text-accent" size={20} />
          <span className="min-w-0"><span className="block truncate text-sm font-semibold">{videoTitle(videoSelected)}</span>
          <span className="block text-xs text-muted">{videoAudio ? "Solo audio" : "Video"} · {videoPlaying ? "Reproduciendo" : "En pausa"}</span></span>
        </button>
        <button type="button" className="grid size-11 place-items-center rounded-full text-fg" aria-label={videoPlaying ? "Pausar video" : "Reanudar video"} onClick={() => useVideoSession.getState().toggle?.()}>
          {videoPlaying ? <Pause size={21} /> : <Play size={21} />}
        </button>
      </div>
    </div>
  );
  if (!track) return null;

  return (
    <div className="shine-mini pointer-events-none absolute inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 px-2 pb-2">
      <div className="pointer-events-auto overflow-hidden rounded-[20px] bg-surface/90 shadow-[0_8px_32px_rgba(0,0,0,0.6),0_0_0_1px_rgba(255,255,255,0.08)] backdrop-blur-2xl transition-transform active:scale-[0.98]">
        <Progress key={track.id} compact />
        <div className="flex items-center gap-2 px-3 py-2.5">
          <button {...swipe} type="button" className="touch-pan-y flex min-w-0 flex-1 items-center gap-3 text-left" onClick={openPlayer}>
            <CoverArt track={track} size="xs" rounded="rounded-md" spinning={isPlaying} className="shadow-md" />
            <span className="min-w-0 flex-1 flex flex-col justify-center">
              <span className="block truncate text-[15px] font-semibold tracking-tight text-fg leading-tight">{track.title}</span>
              <span className="block truncate text-[13px] font-medium text-muted/80 leading-tight mt-0.5">{fromRadio ? "SHINE Radio" : track.artist} · {busy ? "Cargando…" : isPlaying ? "Reproduciendo" : status === "interrupted" ? "Interrumpida" : status === "error" ? "Error de reproducción" : "En pausa"}</span>
            </span>
          </button>
          <button
            type="button"
            className={cn("grid size-10 place-items-center rounded-full transition-colors", track.favorite ? "text-heart bg-heart/10" : "text-muted hover:bg-white/5")}
            aria-label="Favorito"
            onClick={() => void toggleFavorite(track.id)}
          >
            <Heart className={cn("size-5", track.favorite && "fill-current")} />
          </button>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full text-fg hover:bg-white/5 transition-colors"
            aria-label={isPlaying || busy ? "Pausa" : "Reproducir"}
            onClick={() => void togglePlay()}
          >
            {isPlaying ? <Pause className="size-6 fill-current" /> : <Play className="size-6 fill-current ml-0.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
