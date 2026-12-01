import * as Slider from "@radix-ui/react-slider";
import { useEffect, useRef, useState } from "react";
import { audioEngine } from "@/lib/music/audio-engine";
import { useLibraryStore } from "@/lib/store/library-store";
import { formatTime } from "@/lib/utils";

export function Progress({ compact = false, waveform }: { compact?: boolean; waveform?: number[] }) {
  const duration = useLibraryStore((s) => s.duration);
  const currentTime = useLibraryStore((s) => s.currentTime);
  const isPlaying = useLibraryStore((s) => s.isPlaying);
  const seek = useLibraryStore((s) => s.seek);
  const [scrubTime, setScrubTime] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const activePointer = useRef(false);
  const root = useRef<HTMLSpanElement>(null);
  const total = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const value = Math.max(0, Math.min(scrubTime ?? currentTime, total));

  useEffect(() => {
    let frame = 0;
    const width = root.current?.clientWidth ?? 0;
    const paint = () => {
      const time = dragging ? value : isPlaying ? audioEngine.currentTime() : value;
      const fraction = total ? Math.max(0, Math.min(time / total, 1)) : 0;
      root.current?.style.setProperty("--progress", String(fraction));
      root.current?.style.setProperty("--thumb-offset", (fraction - (total ? value / total : 0)) * width + "px");
      if (isPlaying && !dragging) frame = requestAnimationFrame(paint);
    };
    paint();
    return () => cancelAnimationFrame(frame);
  }, [dragging, isPlaying, total, value]);

  const stopDragging = () => {
    activePointer.current = false;
    setDragging(false);
    setScrubTime(null);
  };

  return (
    <div className={compact ? "storm-progress compact" : "storm-progress"}>
      <Slider.Root ref={root} className="storm-slider" disabled={!total}
        min={0} max={total || 1} step={0.01} value={[value]}
        onPointerDown={() => { activePointer.current = true; setDragging(true); setScrubTime(value); }}
        onLostPointerCapture={stopDragging} onPointerCancel={stopDragging} onPointerUp={stopDragging}
        onValueChange={([time]) => { if (activePointer.current) setScrubTime(time ?? null); }}
        onValueCommit={([time]) => { if (time !== undefined) seek(time); stopDragging(); }}>
        <Slider.Track className="storm-track">
          {waveform?.length && !compact ? (
            <span aria-hidden="true" className="storm-waveform">
              {waveform.map((peak, i) => <i key={i} style={{ height: Math.max(12, peak * 100) + "%" }} />)}
            </span>
          ) : null}
          <span className="storm-fill" />
        </Slider.Track>
        <Slider.Thumb className="storm-thumb" aria-label={compact ? "Progreso del minirreproductor" : "Progreso de la canción"}
          aria-valuetext={formatTime(value)}>
          {dragging && <span className="storm-time-tooltip">{formatTime(value)}</span>}
        </Slider.Thumb>
      </Slider.Root>
      {!compact && <span className="flex justify-between text-xs tabular-nums text-muted">
        <span>{formatTime(value)}</span><span>−{formatTime(Math.max(0, total - value))}</span>
      </span>}
    </div>
  );
}
