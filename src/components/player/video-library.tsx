import { applyMedia, claimVideoMediaSession } from "@/lib/store/playback";
import { useLibraryStore } from "@/lib/store/library-store";
import { useVideoSession } from "@/lib/store/video-session";
import { saveVideoDetails } from "@/lib/music/db";
import { useEffect, useRef, useState } from "react";
import { Film, Headphones, PictureInPicture2, Plus, Send } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { changeVideo, getAudio, listVideos, type LocalVideo } from "@/lib/music/db";
import { audioEngine } from "@/lib/music/audio-engine";
import { formatTime } from "@/lib/utils";

const pipMode = "picture-in-picture";
type SafariVideo = HTMLVideoElement & {
  webkitSupportsPresentationMode?: (mode: string) => boolean;
  webkitPresentationMode?: string;
  webkitSetPresentationMode?: (mode: string) => void;
};

export function VideoLibrary() {
  const [library, setLibrary] = useState<LocalVideo[]>([]);
  const [active, setActive] = useState<{ file: LocalVideo; url: string }>();
  const [audioOnly, setAudioOnly] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const video = useRef<SafariVideo>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const upload = useRef<HTMLInputElement>(null);
  const resumeAt = useRef<number | null>(null);
  const lastSave = useRef(0);
  const [pipHint, setPipHint] = useState("");
  const autoplay = useRef(false);
  const loadRequest = useRef(0);
  const updateSession = useVideoSession.setState;

  function remember(file: LocalVideo, patch: Partial<LocalVideo>) {
    void saveVideoDetails(file.id, patch).then((saved) => {
      if (saved) setLibrary((entries) => entries.map((item) => item.id === saved.id ? saved : item));
    }).catch(() => {});
  }
  function savePosition(element: HTMLMediaElement, force = false) {
    if (!active || resumeAt.current !== null || !Number.isFinite(element.duration) ||
        (!force && Date.now() - lastSave.current < 2000)) return;
    lastSave.current = Date.now();
    remember(active.file, { position: element.currentTime, duration: element.duration, viewedAt: Date.now() });
  }

  useEffect(() => { void listVideos().then(setLibrary).catch(() => setError("No se pudo abrir tu biblioteca de videos.")); }, []);
  useEffect(() => {
    const music = audioEngine.element;
    const stop = () => {
      if (!useVideoSession.getState().selected) return;
      claimVideoMediaSession(false);
      updateSession({ selected: null, playing: false });
      video.current?.pause();
      audio.current?.pause();
      applyMedia(useLibraryStore.getState);
    };
    music.addEventListener("play", stop);
    return () => {
      music.removeEventListener("play", stop);
      claimVideoMediaSession(false);
      if (navigator.mediaSession && !useLibraryStore.getState().currentId) {
        navigator.mediaSession.metadata = null;
        navigator.mediaSession.playbackState = "none";
      }
      applyMedia(useLibraryStore.getState);
    };
  }, []);
  useEffect(() => () => { if (active) URL.revokeObjectURL(active.url); }, [active]);

  useEffect(() => {
    const recent = library.filter((file) => (file.position ?? 0) > 0 && (file.position ?? 0) < (file.duration ?? Infinity) - 0.3)
      .sort((a, b) => (b.viewedAt ?? 0) - (a.viewedAt ?? 0))[0] ?? null;
    updateSession({ recent });
  }, [library, updateSession]);

  async function open(file: LocalVideo, play = false, temporaryFile?: File) {
    const request = ++loadRequest.current;
    video.current?.pause();
    audio.current?.pause();
    const stored = temporaryFile ?? await getAudio(file.id).catch(() => undefined);
    if (request !== loadRequest.current) return;
    if (!stored) { setError("El archivo ya no está disponible."); return; }
    const position = file.position ?? 0;
    resumeAt.current = file.duration && position >= file.duration - 0.25 ? 0 : position;
    setPipHint("");
    autoplay.current = play;
    updateSession({ selected: file, playing: false, audioOnly: false });
    setError("");
    setAudioOnly(false);
    setVideoReady(false);
    setActive({ file, url: URL.createObjectURL(stored) });
  }

  function playMedia(event: React.SyntheticEvent<HTMLMediaElement>) {
    const element = event.currentTarget;
    if (active) updateSession({ selected: active.file, playing: false });
    claimVideoMediaSession(true);
    audioEngine.pause();
    if (!navigator.mediaSession || typeof MediaMetadata === "undefined" || !active) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: videoTitle(active.file), artist: "SHINE" });
    for (const action of ["nexttrack", "previoustrack", "seekbackward", "seekforward"] as const) {
      try { navigator.mediaSession.setActionHandler(action, null); } catch { /* Browser-specific action. */ }
    }
    const actions = {
      play: () => { void element.play().catch(() => setError("Toca reproducir dentro de SHINE.")); },
      pause: () => element.pause(),
      seekto: ({ seekTime }: MediaSessionActionDetails) => { if (Number.isFinite(seekTime)) element.currentTime = seekTime!; },
    };
    for (const [action, handler] of Object.entries(actions)) {
      try { navigator.mediaSession.setActionHandler(action as MediaSessionAction, handler); } catch { /* Browser-specific action. */ }
    }
    navigator.mediaSession.playbackState = "paused";
  }

  function updatePlaying(element: HTMLMediaElement, playing: boolean) {
    if (element !== (audioOnly ? audio.current : video.current)) return;
    const current = useVideoSession.getState();
    if (!current.selected) return;
    const live = playing && !element.paused && !element.ended;
    updateSession({ playing: live });
    if (navigator.mediaSession) navigator.mediaSession.playbackState = live ? "playing" : "paused";
    if (!live) savePosition(element, true);
  }

  function updateMediaState(event: React.SyntheticEvent<HTMLMediaElement>) {
    const element = event.currentTarget;
    if (element !== (audioOnly ? audio.current : video.current) || !navigator.mediaSession || !navigator.mediaSession.metadata) return;
    if (element.paused && useVideoSession.getState().selected) navigator.mediaSession.playbackState = "paused";
    if (Number.isFinite(element.duration) && element.duration > 0) {
      try {
        navigator.mediaSession.setPositionState?.({
          duration: element.duration, position: Math.min(element.duration, element.currentTime), playbackRate: element.playbackRate,
        });
      } catch { /* The media timeline can change while Safari switches modes. */ }
    }
  }

  function switchMode() {
    const from = audioOnly ? audio.current : video.current;
    const to = audioOnly ? video.current : audio.current;
    if (!from || !to) return;
    const wasPlaying = !from.paused && !from.ended;
    resumeAt.current = from.currentTime;
    from.pause();
    if (!audioOnly && video.current?.webkitPresentationMode === pipMode) video.current.webkitSetPresentationMode?.("inline");
    if (!audioOnly && document.pictureInPictureElement) void document.exitPictureInPicture().catch(() => {});
    if (to.readyState) restorePosition(to);
    setAudioOnly(!audioOnly);
    updateSession({ audioOnly: !audioOnly, playing: false });
    setError("");
    if (wasPlaying) void to.play().catch(() => setError("Pulsa Reproducir para continuar. Para solo audio, usa un MP4 con audio AAC."));
  }

  async function pictureInPicture() {
    const element = video.current;
    if (!element) return;
    setPipHint("");
    try {
      if (element.webkitSupportsPresentationMode?.(pipMode) && element.webkitSetPresentationMode) {
        const entering = element.webkitPresentationMode !== pipMode;
        element.webkitSetPresentationMode(entering ? pipMode : "inline");
        if (entering) {
          await new Promise((resolve) => window.setTimeout(resolve, 450));
          if (element.webkitPresentationMode !== pipMode) throw new Error("PiP no se activó");
        }
      } else if (document.pictureInPictureElement === element) {
        await document.exitPictureInPicture();
      } else {
        await element.requestPictureInPicture();
        if (document.pictureInPictureElement !== element) throw new Error("PiP no se activó");
      }
    } catch {
      setPipHint("No se pudo abrir la ventana flotante en este dispositivo. Puedes seguir con Solo audio.");
    }
  }

  function restorePosition(element: HTMLMediaElement) {
    if (Number.isFinite(element.duration) && resumeAt.current !== null) {
      element.currentTime = Math.min(resumeAt.current, element.duration);
      resumeAt.current = null;
    }
  }

  const playSelected = () => {
    const element = audioOnly ? audio.current : video.current;
    if (!element) return;
    if (element.paused) void element.play().catch(() => setError("No se pudo iniciar la reproducción."));
    else element.pause();
  };
  useEffect(() => {
    const stop = () => {
      const element = audioOnly ? audio.current : video.current;
      if (element) savePosition(element, true);
    };
    document.addEventListener("visibilitychange", stop);
    window.addEventListener("pagehide", stop);
    updateSession({ toggle: playSelected, open, importFile: () => upload.current?.click() });
    return () => {
      document.removeEventListener("visibilitychange", stop);
      window.removeEventListener("pagehide", stop);
    };
  });

  function captureThumbnail(element: HTMLVideoElement, file: LocalVideo) {
    if (!element.videoWidth) return;
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 240;
      canvas.height = Math.max(1, Math.round(240 * element.videoHeight / element.videoWidth));
      canvas.getContext("2d")?.drawImage(element, 0, 0, canvas.width, canvas.height);
      remember(file, { thumbnail: canvas.toDataURL("image/jpeg", 0.72), duration: element.duration });
    } catch { /* A missing thumbnail does not affect playback. */ }
  }

  return <section className="pb-8">
    <PageHeader kicker="SHINE" title="Videos" action={<Button disabled={busy} onClick={() => upload.current?.click()}>
      <Plus size={18} /> Importar
    </Button>} />
    <details className="shine-import mx-5 mb-4">
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 px-3 text-sm font-medium">
        <Send className="size-4 text-accent" /> Importar video desde Telegram
      </summary>
      <div className="px-3 pb-3">
        <p className="text-sm text-muted">Guarda el video del bot en Archivos y toca Importar en SHINE.</p>
        <a className="mt-2 inline-flex min-h-11 items-center font-semibold text-accent" href="https://t.me/Topsaversbot" target="_blank" rel="noopener noreferrer">Abrir Top Savers en Telegram</a>
      </div>
    </details>
    <input ref={upload} type="file" accept="video/*,.mp4,.mov,.m4v,.webm" hidden onChange={async (event) => {
      const file = event.currentTarget.files?.[0];
      event.currentTarget.value = "";
      if (!file) return;
      setError("");
      if (!file.type.startsWith("video/") && !/\.(mp4|mov|m4v|webm)$/i.test(file.name)) {
        setError("Selecciona un archivo de video. En iPhone recomendamos MP4."); return;
      }
      setBusy(true);
      const record = { id: "video:" + crypto.randomUUID(), name: file.name, size: file.size, addedAt: Date.now() };
      try { setLibrary(await changeVideo(record, file)); updateSession({ imported: record });
        void probeVideo(file).then((details) => remember(record, details)); }
      catch {
        await open(record, false, file);
        setError("El navegador no pudo guardar este archivo. Puedes reproducirlo ahora, pero tendrás que volver a seleccionarlo al cerrar SHINE.");
      }
      finally { setBusy(false); }
    }} />
    {error && <p className="mx-5 my-2 rounded-xl bg-elevated p-3 text-sm text-accent" role="alert">{error}</p>}
    <div className="mx-5 mb-5 rounded-3xl border border-white/10 bg-surface p-3">
      {active ? <>
        <video key={"video:" + active.url} ref={video} src={active.url} controls playsInline preload="metadata"
          className={audioOnly ? "hidden" : "max-h-[48dvh] w-full rounded-2xl bg-black"} aria-label={videoTitle(active.file)}
          onLoadedMetadata={(event) => {
            restorePosition(event.currentTarget);
            if (autoplay.current) {
              autoplay.current = false;
              void event.currentTarget.play().catch(() => setError("Toca Reproducir para iniciar el video."));
            }
            setVideoReady(true);
          }}
          onPlay={playMedia} onPlaying={(event) => updatePlaying(event.currentTarget, true)}
          onWaiting={(event) => updatePlaying(event.currentTarget, false)}
          onPause={(event) => { updatePlaying(event.currentTarget, false); updateMediaState(event); }}
          onEnded={(event) => updatePlaying(event.currentTarget, false)}
          onTimeUpdate={(event) => savePosition(event.currentTarget)}
          onLoadedData={(event) => { if (!library.find((entry) => entry.id === active.file.id)?.thumbnail) captureThumbnail(event.currentTarget, active.file); }}
          onSeeked={(event) => { savePosition(event.currentTarget, true); updateMediaState(event); }} onError={() => setError("No se puede reproducir este formato. Prueba con MP4 (H.264 + AAC).")} />
        <audio key={"audio:" + active.url} ref={audio} src={active.url} controls preload="none" aria-label="Audio del video"
          className={audioOnly ? "w-full" : "hidden"} onPlay={playMedia}
          onPlaying={(event) => updatePlaying(event.currentTarget, true)}
          onWaiting={(event) => updatePlaying(event.currentTarget, false)}
          onPause={(event) => { updatePlaying(event.currentTarget, false); updateMediaState(event); }}
          onEnded={(event) => updatePlaying(event.currentTarget, false)}
          onTimeUpdate={(event) => savePosition(event.currentTarget)}
          onSeeked={(event) => { savePosition(event.currentTarget, true); updateMediaState(event); }}
          onLoadedMetadata={(event) => restorePosition(event.currentTarget)}
          onError={() => { if (audioOnly) setError("Este video no tiene audio compatible con tu navegador."); }} />
        <p className="my-3 break-words text-sm font-semibold">{videoTitle(library.find((item) => item.id === active.file.id) ?? active.file)}</p>
        <div className="flex flex-wrap gap-2">
          {videoReady && !audioOnly && <Button variant="subtle" onClick={() => void pictureInPicture()}><PictureInPicture2 size={18} /> Ventana flotante</Button>}
          <Button variant="subtle" onClick={switchMode}>{audioOnly ? <Film size={18} /> : <Headphones size={18} />}
            {audioOnly ? "Volver al video" : "Solo audio"}</Button>
        </div>
        {pipHint && <p role="status" className="mt-2 text-sm text-muted">{pipHint}</p>}
        {audioOnly && <p className="mt-2 text-xs text-muted">Modo de escucha para usar al bloquear la pantalla.</p>}
      </> : <div className="grid min-h-36 place-items-center gap-2 p-7 text-center text-sm text-muted">
        <Film className="text-accent" /><span>Importa un video desde Archivos para verlo aquí.</span>
      </div>}
    </div>
    <ul className="mx-5 space-y-2">
      {library.map((file) => <li key={file.id} className="flex items-center gap-2 rounded-xl bg-surface px-3">
        <button type="button" className="min-h-12 min-w-0 flex-1 text-left" disabled={busy}
          onClick={() => { setError(""); void open(file).catch(() => setError("No se pudo abrir el video.")); }}>
          <span className="flex items-center gap-3">
            <span className="grid h-10 w-16 shrink-0 place-items-center overflow-hidden rounded-md bg-elevated">
              {file.thumbnail ? <img className="size-full object-cover" src={file.thumbnail} alt="" /> : <Film size={17} className="text-accent" />}
            </span>
            <span className="min-w-0"><span className="block truncate text-sm">{videoTitle(file)}</span>
            <span className="text-xs text-muted">{file.duration ? formatTime(file.duration) : "Video"}{file.position ? " · " + formatTime(file.position) + " visto" : ""}</span></span>
          </span>
        </button>
        <Button variant="ghost" onClick={() => {
          const title = window.prompt("Título del video", videoTitle(file))?.trim();
          if (title) remember(file, { title });
        }}>Renombrar</Button>
        <Button variant="ghost" disabled={busy} onClick={async () => {
          if (!window.confirm(`¿Quitar ${file.name} de SHINE?`)) return;
          setBusy(true);
          try { setLibrary(await changeVideo(file)); if (active?.file.id === file.id) { setActive(undefined); updateSession({ selected: null, playing: false }); } }
          catch { setError("No se pudo quitar el video."); }
          finally { setBusy(false); }
        }}>Quitar</Button>
      </li>)}
    </ul>
  </section>;
}


export function videoTitle(file: LocalVideo) {
  return file.title || file.name.replace(/\.[^.]+$/, "").replace(/\d{8,}/g, " ").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim() || "Video importado";
}

async function probeVideo(file: Blob): Promise<Partial<LocalVideo>> {
  const url = URL.createObjectURL(file);
  const element = document.createElement("video");
  element.preload = "auto";
  element.muted = true;
  try {
    return await new Promise((resolve) => {
      const finish = () => {
        clearTimeout(timeout);
        let thumbnail: string | undefined;
        try {
          if (element.videoWidth) {
            const canvas = document.createElement("canvas");
            canvas.width = 240;
            canvas.height = Math.max(1, Math.round(240 * element.videoHeight / element.videoWidth));
            canvas.getContext("2d")?.drawImage(element, 0, 0, canvas.width, canvas.height);
            thumbnail = canvas.toDataURL("image/jpeg", .72);
          }
        } catch { /* Fall back to the icon. */ }
        resolve({ duration: Number.isFinite(element.duration) ? element.duration : undefined, thumbnail });
      };
      const timeout = window.setTimeout(finish, 4500);
      element.onloadeddata = finish;
      element.onerror = finish;
      element.src = url;
    });
  } finally {
    element.onloadeddata = null;
    element.onerror = null;
    element.removeAttribute("src");
    element.load();
    URL.revokeObjectURL(url);
  }
}
