import { RadioToggle } from "./radio-toggle";
import { radioFor } from "@/lib/store/playback";
import { useRef, useState } from "react";
import { GripVertical, Play, Trash2 } from "lucide-react";
import { CoverArt } from "@/components/cover-art";
import { Sheet } from "@/components/ui/sheet";
import { useLibraryStore } from "@/lib/store/library-store";
import { cn } from "@/lib/utils";

export function QueueSheet() {
  const open = useLibraryStore((s) => s.showQueue);
  const setOpen = useLibraryStore((s) => s.setShowQueue);
  const queue = useLibraryStore((s) => s.queue);
  const index = useLibraryStore((s) => s.index);
  const tracks = useLibraryStore((s) => s.tracks);
  const playFromQueue = useLibraryStore((s) => s.playFromQueue);
  const removeFromQueue = useLibraryStore((s) => s.removeFromQueue);
  const reorderQueue = useLibraryStore((s) => s.reorderQueue);

  const radioEnabled = useLibraryStore((s) => s.settings.radio !== false);
  const radioTrack = useLibraryStore((s) => s.radioTrack);
  const repeat = useLibraryStore((s) => s.repeat);
  const currentId = useLibraryStore((s) => s.currentId);
  const suggested = open && radioEnabled && repeat === "off" ? radioFor({ tracks, queue, index, currentId }) : [];
  const dragging = useRef<number | null>(null);
  const [dropTarget, setDropTarget] = useState<number | null>(null);
  const now = queue[index] ? tracks.find((t) => t.id === queue[index]) : null;
  const upcoming = queue.slice(index + 1);

  return (
    <Sheet open={open} onOpenChange={setOpen} title="Cola">
      <div className="mb-4"><RadioToggle /></div>
      {now ? (
        <div className="mb-6">
          <p className="mb-2 text-[11px] uppercase tracking-[0.16em] text-muted">{radioTrack ? "Elegida por SHINE Radio" : "Pista actual"}</p>
          <div className="flex items-center gap-3 rounded-lg bg-elevated px-3 py-3">
            <CoverArt track={now} size="xs" rounded="rounded-sm" />
            <div className="min-w-0">
              <p className="truncate text-sm text-fg">{now.title}</p>
              <p className="truncate text-xs text-muted">{now.artist}</p>
            </div>
          </div>
        </div>
      ) : null}

      <p className="mb-2 text-[11px] uppercase tracking-[0.16em] text-muted">A continuación</p>
      {upcoming.length === 0 ? (
        <p className="py-8 text-sm text-muted">No hay canciones siguientes. Añade temas desde la biblioteca.</p>
      ) : (
        <ul className="flex flex-col gap-1 pb-6">
          {upcoming.map((id, i) => {
            const track = tracks.find((t) => t.id === id);
            if (!track) return null;
            const queueIndex = index + 1 + i;
            return (
              <li key={`${id}-${queueIndex}`} data-queue-index={queueIndex} className={cn("flex items-center gap-2 rounded-md px-1 py-1", dropTarget === queueIndex && "bg-accent/20")}>
                <button type="button" className="grid size-11 shrink-0 touch-none place-items-center text-muted" data-vaul-no-drag
                  aria-label={`Mover ${track.title}`}
                  onKeyDown={(event) => {
                    const to = queueIndex + (event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0);
                    if (to !== queueIndex && to > index && to < queue.length) {
                      event.preventDefault();
                      reorderQueue(queueIndex, to);
                    }
                  }}
                  onPointerDown={(event) => { dragging.current = queueIndex; event.currentTarget.setPointerCapture(event.pointerId); }}
                  onPointerMove={(event) => {
                    if (dragging.current === null) return;
                    const row = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-queue-index]");
                    setDropTarget(row ? Number(row.dataset.queueIndex) : null);
                  }}
                  onPointerCancel={() => { dragging.current = null; setDropTarget(null); }}
                  onPointerUp={(event) => {
                    const row = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-queue-index]");
                    if (dragging.current !== null && row) reorderQueue(dragging.current, Number(row.dataset.queueIndex));
                    dragging.current = null; setDropTarget(null);
                  }}><GripVertical className="size-5" /></button>
                <button
                  type="button"
                  className="min-w-0 flex-1 text-left"
                  onClick={() => void playFromQueue(queueIndex)}
                >
                  <p className="truncate text-sm text-fg">{track.title}</p>
                  <p className="truncate text-xs text-muted">{track.artist}</p>
                </button>
                <button
                  type="button"
                  className={cn("grid size-10 place-items-center rounded-full text-muted", i === 0 && "hidden")}
                  aria-label="Subir"
                  onClick={() => reorderQueue(queueIndex, queueIndex - 1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="grid size-10 place-items-center rounded-full text-muted"
                  aria-label="Reproducir ahora"
                  onClick={() => void playFromQueue(queueIndex)}
                >
                  <Play className="size-4 fill-current" />
                </button>
                <button
                  type="button"
                  className="grid size-10 place-items-center rounded-full text-muted"
                  aria-label="Quitar"
                  onClick={() => removeFromQueue(queueIndex)}
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {suggested.length > 0 && <section className="pb-5">
        <h3 className="mb-2 text-sm font-semibold text-accent">A continuación · SHINE Radio</h3>
        <ul>{suggested.map((track) => <li key={track.id} className="py-2 text-sm">
          {track.title} <span className="text-muted">· {track.artist}</span>
        </li>)}</ul>
      </section>}
    </Sheet>
  );
}
