import { cachedGenerativeCover } from "@/lib/music/covers";
import type { RepeatMode, Track } from "@/lib/music/types";

type Handlers = {
  play: () => void;
  pause: () => void;
  next: () => void;
  previous: () => void;
  seek: (time: number) => void;
};

export function syncMediaSession(
  track: Track | null,
  isPlaying: boolean,
  position: number,
  duration: number,
  coverUrl: string | null,
  handlers: Handlers,
) {
  if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
  const session = navigator.mediaSession;
  if (!track) {
    session.metadata = null;
    return;
  }
  const artworkSrc = coverUrl || cachedGenerativeCover(`${track.artist}::${track.album}`);
  session.metadata = new MediaMetadata({
    title: track.title,
    artist: track.artist,
    album: track.album,
    artwork: artworkSrc
      ? [
          { src: artworkSrc, sizes: "512x512", type: artworkSrc.startsWith("data:") ? "image/jpeg" : "image/jpeg" },
        ]
      : [],
  });
  session.playbackState = isPlaying ? "playing" : "paused";
  try {
    session.setPositionState({
      duration: duration || track.duration || 0,
      playbackRate: 1,
      position: Math.min(position, duration || track.duration || 0),
    });
  } catch {
    // Safari can throw if duration is 0
  }
  const bind = (action: MediaSessionAction, fn: () => void) => {
    try {
      session.setActionHandler(action, fn);
    } catch {
      // unsupported action
    }
  };
  bind("play", handlers.play);
  bind("pause", handlers.pause);
  bind("previoustrack", handlers.previous);
  bind("nexttrack", handlers.next);
  bind("seekbackward", () => handlers.seek(Math.max(0, position - 10)));
  bind("seekforward", () => handlers.seek(position + 10));
  try {
    session.setActionHandler("seekto", (details) => {
      if (typeof details.seekTime === "number") handlers.seek(details.seekTime);
    });
  } catch {
    // ignore
  }
}

export function repeatLabel(mode: RepeatMode): string {
  if (mode === "one") return "Repetir canción";
  if (mode === "all") return "Repetir cola";
  return "No repetir";
}
