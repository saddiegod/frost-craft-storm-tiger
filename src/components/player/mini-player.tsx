import { Heart, Pause, Play } from "lucide-react";
import { CoverArt } from "@/components/cover-art";
import { useLibraryStore } from "@/lib/store/library-store";
import { cn } from "@/lib/utils";

export function MiniPlayer() {
  const currentId = useLibraryStore((s) => s.currentId);
  const tracks = useLibraryStore((s) => s.tracks);
  const isPlaying = useLibraryStore((s) => s.isPlaying);
  const currentTime = useLibraryStore((s) => s.currentTime);
  const duration = useLibraryStore((s) => s.duration);
  const togglePlay = useLibraryStore((s) => s.togglePlay);
  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
  const openPlayer = useLibraryStore((s) => s.openPlayer);
  const track = tracks.find((t) => t.id === currentId);
  if (!track) return null;
  const progress = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 px-2 pb-2">
      <div className="pointer-events-auto overflow-hidden rounded-[20px] bg-surface/90 shadow-[0_8px_32px_rgba(0,0,0,0.6),0_0_0_1px_rgba(255,255,255,0.08)] backdrop-blur-2xl transition-transform active:scale-[0.98]">
        <div className="h-[3px] bg-white/5">
          <div className="h-full bg-accent transition-[width] duration-150 ease-linear rounded-r-full" style={{ width: `${progress * 100}%` }} />
        </div>
        <div className="flex items-center gap-2 px-3 py-2.5">
          <button type="button" className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={openPlayer}>
            <CoverArt track={track} size="xs" rounded="rounded-md" spinning={isPlaying} className="shadow-md" />
            <span className="min-w-0 flex-1 flex flex-col justify-center">
              <span className="block truncate text-[15px] font-semibold tracking-tight text-fg leading-tight">{track.title}</span>
              <span className="block truncate text-[13px] font-medium text-muted/80 leading-tight mt-0.5">{track.artist}</span>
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
            aria-label={isPlaying ? "Pausa" : "Reproducir"}
            onClick={() => void togglePlay()}
          >
            {isPlaying ? <Pause className="size-6 fill-current" /> : <Play className="size-6 fill-current ml-0.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
