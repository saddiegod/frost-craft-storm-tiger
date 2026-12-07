import { useEffect, useRef } from "react";
import { Heart, MoreHorizontal, Pause, Play } from "lucide-react";
import { CoverArt } from "@/components/cover-art";
import { useLibraryStore } from "@/lib/store/library-store";
import type { Track } from "@/lib/music/types";
import { cn, formatTime } from "@/lib/utils";

type Props = {
  track: Track;
  queue?: string[];
  subtitle?: string;
  index?: number;
  showAlbum?: boolean;
};

export function TrackRow({ track, queue, subtitle, index, showAlbum }: Props) {
  const active = useLibraryStore((s) => s.currentId === track.id);
  const isPlaying = useLibraryStore((s) => s.isPlaying && s.currentId === track.id);
  const playTrack = useLibraryStore((s) => s.playTrack);
  const togglePlay = useLibraryStore((s) => s.togglePlay);
  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
  const setContext = useLibraryStore((s) => s.setContext);
  const hold = useRef<number | undefined>(undefined);
  const held = useRef(false);
  const clearHold = () => window.clearTimeout(hold.current);
  useEffect(() => () => window.clearTimeout(hold.current), []);

  const onPlay = () => {
    if (active) void togglePlay();
    else void playTrack(track.id, queue);
  };

  return (
    <div
      className={cn(
        "shine-track-row group flex items-center gap-3 rounded-lg px-2 py-2 -mx-2 transition-colors duration-150",
        active ? "bg-elevated" : "hover:bg-elevated/70",
      )}
      onContextMenu={(event) => {
        event.preventDefault();
        setContext({ type: "track", id: track.id });
      }}
      onPointerDown={(event) => {
        held.current = false;
        if (event.pointerType !== "touch" || (event.target instanceof Element && event.target.closest("[aria-label]"))) return;
        hold.current = window.setTimeout(() => {
          held.current = true;
          setContext({ type: "track", id: track.id });
        }, 480);
      }}
      onPointerUp={clearHold}
      onPointerMove={clearHold}
      onPointerCancel={clearHold}
      onPointerLeave={clearHold}
      onClickCapture={(event) => {
        if (!held.current || event.detail === 0) return;
        held.current = false;
        event.stopPropagation();
        event.preventDefault();
      }}
    >
      <button type="button" onClick={onPlay} className="relative shrink-0 pressable">
        {typeof index === "number" ? (
          <span className="grid size-10 place-items-center text-sm tabular-nums text-muted">{index}</span>
        ) : (
          <CoverArt track={track} size="xs" rounded="rounded-sm" />
        )}
        {active ? (
          <span className="absolute inset-0 grid place-items-center rounded-sm bg-black/35 text-fg">
            {isPlaying ? <Pause className="size-3.5 fill-current" /> : <Play className="size-3.5 fill-current ml-0.5" />}
          </span>
        ) : null}
      </button>
      <button type="button" className="min-w-0 flex-1 text-left" onClick={onPlay}>
        <p className={cn("select-text truncate text-[15px] leading-tight", active ? "text-accent" : "text-fg")}>{track.title}</p>
        <p className="mt-0.5 truncate text-xs text-muted">
          {subtitle ?? (showAlbum ? `${track.artist} · ${track.album}` : track.artist)}
        </p>
      </button>
      <p className="hidden shrink-0 text-xs tabular-nums text-faint sm:block">{formatTime(track.duration)}</p>
      <button
        type="button"
        className={cn(
          "grid size-11 place-items-center rounded-full",
          track.favorite ? "text-heart" : "hidden text-faint md:grid md:opacity-0 md:group-hover:opacity-100",
        )}
        aria-label={track.favorite ? "Quitar de favoritos" : "Favorito"}
        onClick={() => void toggleFavorite(track.id)}
      >
        <Heart className={cn("size-4", track.favorite && "fill-current")} />
      </button>
      <button
        type="button"
        className="grid size-11 place-items-center rounded-full text-muted"
        aria-label="Más opciones"
        onClick={() => setContext({ type: "track", id: track.id })}
      >
        <MoreHorizontal className="size-5" />
      </button>
    </div>
  );
}
