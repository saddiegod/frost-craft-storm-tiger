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
  playbackRate: number,
  handlers: Handlers,
) {
  if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
  const session = navigator.mediaSession;
  if (!track) {
    session.metadata = null;
    session.playbackState = "none";
    return;
  }
  // Register the transport commands before publishing artwork and position.
  bindTransport(session, handlers);
  const artworkSrc = coverUrl || cachedGenerativeCover(`${track.artist}::${track.album}`);
  if (typeof MediaMetadata !== "undefined") session.metadata = new MediaMetadata({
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
      playbackRate: playbackRate || 1,
      position: Math.min(position, duration || track.duration || 0),
    });
  } catch {
    // Safari can throw if duration is 0
  }
}

function bindTransport(session: MediaSession, handlers: Handlers) {
  const bind = (action: MediaSessionAction, fn: (() => void) | null) => {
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
  bind("seekbackward", null);
  bind("seekforward", null);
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
