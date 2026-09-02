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
    <div className="pointer-events-none absolute inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 px-3">
      <div className="pointer-events-auto overflow-hidden rounded-[18px] bg-elevated/90 shadow-[0_0_0_1px_rgb(243_241_236/0.1),0_12px_40px_rgb(0_0_0/0.35)] backdrop-blur-xl">
        <div className="h-0.5 bg-fg/10">
          <div className="h-full bg-accent transition-[width] duration-150 ease-linear" style={{ width: `${progress * 100}%` }} />
        </div>
        <div className="flex items-center gap-3 px-2.5 py-2">
          <button type="button" className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={openPlayer}>
            <CoverArt track={track} size="xs" rounded="rounded-sm" spinning={isPlaying} />
            <span className="min-w-0">
              <span className="block truncate text-sm text-fg">{track.title}</span>
              <span className="block truncate text-xs text-muted">{track.artist}</span>
            </span>
          </button>
          <button
            type="button"
            className={cn("grid size-11 place-items-center rounded-full", track.favorite ? "text-heart" : "text-muted")}
            aria-label="Favorito"
            onClick={() => void toggleFavorite(track.id)}
          >
            <Heart className={cn("size-4", track.favorite && "fill-current")} />
          </button>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full text-fg"
            aria-label={isPlaying ? "Pausa" : "Reproducir"}
            onClick={() => void togglePlay()}
          >
            {isPlaying ? <Pause className="size-5 fill-current" /> : <Play className="size-5 fill-current ml-0.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
