import { useEffect, useState } from "react";
import { getCover } from "@/lib/music/db";
import type { Track } from "@/lib/music/types";

export function useCoverColor(track?: Track) {
  const id = track?.hasCover ? track.id : undefined;
  const [color, setColor] = useState<{ id: string; css: string }>();
  useEffect(() => {
    if (!id) return;
    let stale = false;
    void (async () => {
      const blob = await getCover(id);
      if (!blob || stale) return;
      const bitmap = await createImageBitmap(blob);
      try {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 24;
        const context = canvas.getContext("2d");
        if (!context || stale) return;
        context.drawImage(bitmap, 0, 0, 24, 24);
        const pixels = context.getImageData(0, 0, 24, 24).data;
        const buckets = new Map<string, number>();
        for (let i = 0; i < pixels.length; i += 4) {
          const rgb = [pixels[i]!, pixels[i+1]!, pixels[i+2]!];
          const max = Math.max(...rgb);
          if (pixels[i+3]! < 200 || max < 45 || Math.min(...rgb) > 225) continue;
          const key = rgb.map((channel) => Math.min(255, 16 + Math.floor(channel / 32) * 32)).join(" ");
          buckets.set(key, (buckets.get(key) ?? 0) + 1);
        }
        const dominant = [...buckets].sort((a, b) => b[1] - a[1])[0]?.[0];
        if (dominant && !stale) setColor({ id, css: "rgb(" + dominant + " / 0.65)" });
      } finally { bitmap.close(); }
    })().catch(() => {});
    return () => { stale = true; };
  }, [id]);
  return color?.id === id ? color?.css : undefined;
}
