import { applyMedia, claimVideoMediaSession } from "@/lib/store/playback";
import { useLibraryStore } from "@/lib/store/library-store";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Film, Headphones, PictureInPicture2, Plus } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { changeVideo, getAudio, listVideos, type LocalVideo } from "@/lib/music/db";
import { audioEngine } from "@/lib/music/audio-engine";
import { formatBytes } from "@/lib/utils";

export const Route = createFileRoute("/_app/videos")({ component: Videos });

const pipMode = "picture-in-picture";
type SafariVideo = HTMLVideoElement & {
  webkitSupportsPresentationMode?: (mode: string) => boolean;
  webkitPresentationMode?: string;
  webkitSetPresentationMode?: (mode: string) => void;
};

function Videos() {
  const [library, setLibrary] = useState<LocalVideo[]>([]);
  const [active, setActive] = useState<{ file: LocalVideo; url: string }>();
  const [audioOnly, setAudioOnly] = useState(false);
  const [canPiP, setCanPiP] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const video = useRef<SafariVideo>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const upload = useRef<HTMLInputElement>(null);
  const resumeAt = useRef(0);

  useEffect(() => { void listVideos().then(setLibrary).catch(() => setError("No se pudo abrir tu biblioteca de videos.")); }, []);
  useEffect(() => {
    const music = audioEngine.element;
    const stop = () => { claimVideoMediaSession(false); video.current?.pause(); audio.current?.pause(); };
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

  async function open(file: LocalVideo, blob?: Blob) {
    const stored = blob ?? await getAudio(file.id);
    if (!stored) throw new Error("El archivo ya no está disponible.");
    resumeAt.current = 0;
    setAudioOnly(false);
    setCanPiP(false);
    setActive({ file, url: URL.createObjectURL(stored) });
  }

  function playMedia(event: React.SyntheticEvent<HTMLMediaElement>) {
    const element = event.currentTarget;
    claimVideoMediaSession(true);
    audioEngine.pause();
    if (!navigator.mediaSession || typeof MediaMetadata === "undefined" || !active) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: active.file.name, artist: "SHINE" });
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
    navigator.mediaSession.playbackState = "playing";
  }

  function updateMediaState(event: React.SyntheticEvent<HTMLMediaElement>) {
    const element = event.currentTarget;
    if (element !== (audioOnly ? audio.current : video.current) || !navigator.mediaSession || !navigator.mediaSession.metadata) return;
    if (element.paused) navigator.mediaSession.playbackState = "paused";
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
    resumeAt.current = from.currentTime;
    from.pause();
    if (!audioOnly && video.current?.webkitPresentationMode === pipMode) video.current.webkitSetPresentationMode?.("inline");
    if (!audioOnly && document.pictureInPictureElement) void document.exitPictureInPicture().catch(() => {});
    if (to.readyState) to.currentTime = resumeAt.current;
    setAudioOnly(!audioOnly);
    setError("");
    void to.play().catch(() => setError("Pulsa Reproducir para continuar. Para solo audio, usa un MP4 con audio AAC."));
  }

  async function pictureInPicture() {
    const element = video.current;
    if (!element) return;
    setError("");
    try {
      if (element.webkitSupportsPresentationMode?.(pipMode) && element.webkitSetPresentationMode) {
        element.webkitSetPresentationMode(element.webkitPresentationMode === pipMode ? "inline" : pipMode);
      } else if (document.pictureInPictureElement === element) {
        await document.exitPictureInPicture();
      } else {
        await element.requestPictureInPicture();
      }
    } catch {
      setError("Reproduce el video antes de abrir la ventana flotante.");
    }
  }

  function restorePosition(element: HTMLMediaElement) {
    if (Number.isFinite(element.duration) && resumeAt.current > 0) {
      element.currentTime = Math.min(resumeAt.current, element.duration);
    }
  }

  return <section className="pb-8">
    <PageHeader kicker="SHINE" title="Videos" action={<Button disabled={busy} onClick={() => upload.current?.click()}>
      <Plus size={18} /> Importar
    </Button>} />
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
      try { setLibrary(await changeVideo(record, file)); await open(record, file); }
      catch { setError("No se pudo guardar el video. Comprueba que haya espacio disponible."); }
      finally { setBusy(false); }
    }} />
    {error && <p className="mx-5 my-2 rounded-xl bg-elevated p-3 text-sm text-accent" role="alert">{error}</p>}
    <div className="mx-5 mb-5 rounded-3xl border border-white/10 bg-surface p-3">
      {active ? <>
        <video key={"video:" + active.url} ref={video} src={active.url} controls playsInline preload="metadata"
          className={audioOnly ? "hidden" : "max-h-[48dvh] w-full rounded-2xl bg-black"} aria-label={active.file.name}
          onLoadedMetadata={(event) => {
            restorePosition(event.currentTarget);
            setCanPiP(Boolean(video.current?.webkitSupportsPresentationMode?.(pipMode) || document.pictureInPictureEnabled));
          }}
          onPlay={playMedia} onPause={updateMediaState} onSeeked={updateMediaState} onError={() => setError("No se puede reproducir este formato. Prueba con MP4 (H.264 + AAC).")} />
        <audio key={"audio:" + active.url} ref={audio} src={active.url} controls preload="none" aria-label="Audio del video"
          className={audioOnly ? "w-full" : "hidden"} onPlay={playMedia} onPause={updateMediaState} onSeeked={updateMediaState}
          onLoadedMetadata={(event) => restorePosition(event.currentTarget)}
          onError={() => { if (audioOnly) setError("Este video no tiene audio compatible con tu navegador."); }} />
        <p className="my-3 break-words text-sm font-semibold">{active.file.name}</p>
        <div className="flex flex-wrap gap-2">
          {canPiP && !audioOnly && <Button variant="subtle" onClick={() => void pictureInPicture()}><PictureInPicture2 size={18} /> Ventana flotante</Button>}
          <Button variant="subtle" onClick={switchMode}>{audioOnly ? <Film size={18} /> : <Headphones size={18} />}
            {audioOnly ? "Volver al video" : "Solo audio"}</Button>
        </div>
        {audioOnly && <p className="mt-2 text-xs text-muted">Modo de escucha para usar al bloquear la pantalla.</p>}
      </> : <div className="grid min-h-36 place-items-center gap-2 p-7 text-center text-sm text-muted">
        <Film className="text-accent" /><span>Importa un video desde Archivos para verlo aquí.</span>
      </div>}
    </div>
    <ul className="mx-5 space-y-2">
      {library.map((file) => <li key={file.id} className="flex items-center gap-2 rounded-xl bg-surface px-3">
        <button type="button" className="min-h-12 min-w-0 flex-1 text-left" disabled={busy}
          onClick={() => { setError(""); void open(file).catch(() => setError("No se pudo abrir el video.")); }}>
          <span className="block truncate text-sm">{file.name}</span><span className="text-xs text-muted">{formatBytes(file.size)}</span>
        </button>
        <Button variant="ghost" disabled={busy} onClick={async () => {
          if (!window.confirm(`¿Quitar ${file.name} de SHINE?`)) return;
          setBusy(true);
          try { setLibrary(await changeVideo(file)); if (active?.file.id === file.id) setActive(undefined); }
          catch { setError("No se pudo quitar el video."); }
          finally { setBusy(false); }
        }}>Quitar</Button>
      </li>)}
    </ul>
  </section>;
}
