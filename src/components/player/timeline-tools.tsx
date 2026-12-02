import { useState } from "react";
import type { Track } from "@/lib/music/types";
import { useLibraryStore } from "@/lib/store/library-store";
import { Sheet } from "@/components/ui/sheet";
import { formatTime } from "@/lib/utils";

export function TimelineTools({ track, open, close }: { track: Track; open: boolean; close: () => void }) {
  const loop = useLibraryStore((s) => s.loop);
  const time = useLibraryStore((s) => s.currentTime);
  const duration = useLibraryStore((s) => s.duration);
  const speed = useLibraryStore((s) => s.settings.speed ?? 1);
  const [error, setError] = useState(false);
  const controls = useLibraryStore.getState();
  const markers = track.markers ?? [];
  const save = (next: number[]) => {
    setError(false);
    void controls.saveMarkers(track.id, next).catch(() => setError(true));
  };
  return (
    <Sheet open={open} onOpenChange={(value) => { if (!value) close(); }} title="Herramientas de pista">
      <div className="grid gap-5 pb-5">
        <label className="flex items-center justify-between gap-3">
          Velocidad
          <select value={speed} className="shine-chip bg-elevated" onChange={(event) => controls.setSpeed(Number(event.target.value))}>
            {[.5, .75, 1, 1.25, 1.5, 2].map((rate) => <option key={rate} value={rate}>{rate}×</option>)}
          </select>
        </label>
        <section>
          <h3 className="mb-2">Bucle A–B</h3>
          <div className="flex flex-wrap gap-2">
            <button className="shine-chip" disabled={!duration} onClick={() => controls.setLoop({ start: time, end: null })}>A {loop && formatTime(loop.start)}</button>
            <button className="shine-chip" disabled={!loop || time < loop.start + 0.5} onClick={() => {
              if (loop) { controls.setLoop({ ...loop, end: time }); controls.seek(loop.start); }
            }}>B {loop?.end != null && formatTime(loop.end)}</button>
            {loop && <button className="shine-chip" onClick={() => controls.setLoop(null)}>Quitar bucle</button>}
          </div>
        </section>
        <section>
          <h3 className="mb-2">Marcadores</h3>
          <button className="shine-chip" disabled={!duration || markers.length >= 40 || markers.some((m) => Math.abs(m - time) < 0.5)}
            onClick={() => save([...markers, Math.round(time * 10) / 10].sort((a, b) => a - b))}>Marcar {formatTime(time)}</button>
          <ul className="mt-2 space-y-1">
            {markers.map((marker) => <li key={marker} className="flex justify-between">
              <button className="shine-chip" onClick={() => controls.seek(marker)}>Ir a {formatTime(marker)}</button>
              <button className="shine-chip" aria-label={`Quitar marcador de ${formatTime(marker)}`} onClick={() => save(markers.filter((m) => m !== marker))}>Quitar</button>
            </li>)}
          </ul>
          {error && <p role="alert" className="text-accent">No se pudo guardar el marcador.</p>}
        </section>
      </div>
    </Sheet>
  );
}
