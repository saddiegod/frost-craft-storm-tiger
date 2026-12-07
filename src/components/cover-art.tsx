import { useEffect, useRef, useState } from "react";
import { cachedGenerativeCover } from "@/lib/music/covers";
import { getCover } from "@/lib/music/db";
import type { Track } from "@/lib/music/types";
import { cn } from "@/lib/utils";

type Props = {
  track?: Track | null;
  size?: "xs" | "sm" | "md" | "lg" | "hero";
  spinning?: boolean;
  className?: string;
  rounded?: string;
};

const sizes = {
  xs: "size-10",
  sm: "size-14",
  md: "size-[4.5rem]",
  lg: "size-28",
  hero: "w-full aspect-square",
};

export function CoverArt({ track, size = "sm", spinning, className, rounded = "rounded-md" }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [src, setSrc] = useState<string | null>(null);
  const seed = `${track?.artist ?? "shine"}::${track?.album ?? "music"}`;

  useEffect(() => {
    if (!frame.current || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)), { rootMargin: "160px" });
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  const id = track?.hasCover ? track.id : undefined;
  useEffect(() => {
    let url: string | undefined;
    let cancelled = false;
    if (!visible) { setSrc(null); return; }
    if (!id) { setSrc(cachedGenerativeCover(seed)); return; }
    void getCover(id).then((blob) => {
      if (cancelled) return;
      url = blob ? URL.createObjectURL(blob) : undefined;
      setSrc(url ?? cachedGenerativeCover(seed));
    }).catch(() => { if (!cancelled) setSrc(cachedGenerativeCover(seed)); });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, seed, visible]);


  return (
    <div
      ref={frame}
      className={cn(
        "relative overflow-hidden bg-elevated shadow-[0_0_0_1px_rgb(243_241_236/0.08)]",
        rounded,
        sizes[size],
        spinning && "cover-spin",
        className,
      )}
    >
      {src ? (
        <img
          src={src}
          alt=""
          className="size-full object-cover outline outline-1 -outline-offset-1 outline-white/10"
        />
      ) : (
        <div className="size-full bg-elevated" />
      )}
    </div>
  );
}
