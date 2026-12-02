import { useNavigate } from "@tanstack/react-router";
import { useVideoSession } from "@/lib/store/video-session";
import { videoTitle } from "@/components/player/video-library";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Heart, Send, Settings, Play, Library, ListMusic } from "lucide-react";
import { AlbumCard } from "@/components/album-card";
import { ListeningRoom } from "@/components/listening-room";
import { ImportMusic } from "@/components/import-music";
import { CoverArt } from "@/components/cover-art";
import { groupAlbums } from "@/lib/music/library";
import { useLibraryStore } from "@/lib/store/library-store";
import { greetingForHour } from "@/lib/utils";

export const Route = createFileRoute("/_app/")({
  component: HomePage,
});

function HomePage() {
  const recentVideo = useVideoSession((state) => state.recent);
  const navigate = useNavigate();
  const tracks = useLibraryStore((s) => s.tracks);
  const [kicker, setKicker] = useState("Hoy");

  useEffect(() => {
    setKicker(greetingForHour(new Date().getHours()));
  }, []);

  const recentPlayed = [...tracks]
    .filter((t) => t.lastPlayedAt)
    .sort((a, b) => (b.lastPlayedAt ?? 0) - (a.lastPlayedAt ?? 0))
    .slice(0, 12);
  const recentAlbums = groupAlbums(recentPlayed.length ? recentPlayed : tracks).slice(0, 10);
  const added = [...tracks].sort((a, b) => b.addedAt - a.addedAt).slice(0, 8);
  const currentId = useLibraryStore((s) => s.currentId);
  const resume = tracks.find((track) => track.id === currentId) ?? recentPlayed[0];
  const continueListening = () => {
    if (!resume) return;
    const state = useLibraryStore.getState();
    if (resume.id !== state.currentId) void state.playTrack(resume.id);
    else if (!state.isPlaying) void state.togglePlay();
    state.openPlayer();
  };

  return (
    <div className="pb-8">
      <header className="shine-home px-5 pb-6 pt-[calc(16px+env(safe-area-inset-top))]">
        <div className="flex items-center justify-between gap-3">
          <p className="shine-kicker">{kicker}</p>
          <div className="flex items-center gap-2">
            <ImportMusic variant="primary" label="Añadir música" />
            <Link to="/settings" aria-label="Ajustes" className="grid size-11 place-items-center rounded-full bg-white/10"><Settings className="size-5" /></Link>
          </div>
        </div>
        <h1 className="shine-wordmark">SHINE</h1>
        <p className="mt-2 text-sm text-muted">
          {tracks.length ? `${tracks.length} ${tracks.length === 1 ? "canción" : "canciones"} en tu biblioteca` : "Tu biblioteca empieza con el primer archivo."}
        </p>
        <details className="shine-import mt-5">
          <summary className="flex min-h-11 cursor-pointer items-center gap-2 px-3 text-sm font-medium">
            <Send className="size-4 text-accent" /> Importar desde Telegram
          </summary>
          <div className="px-3 pb-3">
            <p className="text-sm leading-relaxed text-muted">Guarda el archivo que te entrega el bot en Archivos. En SHINE, usa Añadir música para audio o abre Videos para importar un video.</p>
            <a className="mt-2 inline-flex min-h-11 items-center font-semibold text-accent" href="https://t.me/Topsaversbot" target="_blank" rel="noopener noreferrer">Abrir Top Savers en Telegram</a>
          </div>
        </details>
      </header>
      {resume && <button type="button" onClick={continueListening} className="shine-resume mx-5 mt-5 flex items-center gap-4 rounded-3xl text-left">
        <CoverArt track={resume} size="lg" className="shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="shine-kicker block">Continuar escuchando</span>
          <span className="mt-1 block truncate text-xl font-semibold">{resume.title}</span>
          <span className="block truncate text-sm text-muted">{resume.artist}</span>
        </span>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-black"><Play className="size-5 fill-current" /></span>
      </button>}
      <div className="mx-5 mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Link to="/library" className="shine-shortcut"><Library className="size-4 text-accent" /> Biblioteca</Link>
        <Link to="/playlists/$id" params={{ id: "smart_favorites" }} className="shine-shortcut"><Heart className="size-4 text-accent" /> Favoritos</Link>
        <Link to="/playlists" className="shine-shortcut"><ListMusic className="size-4 text-accent" /> Playlists</Link>
      </div>
      {recentVideo && <button className="shine-resume mx-5 mt-4 flex items-center gap-3 rounded-3xl text-left" onClick={() => {
        void navigate({ to: "/videos" });
        void useVideoSession.getState().open?.(recentVideo, true);
      }}>
        {recentVideo.thumbnail && <img className="h-12 w-20 rounded-lg object-cover" src={recentVideo.thumbnail} alt="" />}
        <span className="min-w-0"><span className="shine-kicker block">Continuar viendo</span><span className="block truncate">{videoTitle(recentVideo)}</span></span>
      </button>}
      <ListeningRoom tracks={tracks} />
      {tracks.length > 0 && <>
      {recentAlbums.length > 0 ? (
        <section className="mt-2">
          <div className="mb-3 px-5">
            <h2 className="font-display text-xl text-fg">{recentPlayed.length ? "Escuchado recientemente" : "Tus álbumes"}</h2>
          </div>
          <div className="hide-scroll flex gap-3 overflow-x-auto px-5">
            {recentAlbums.map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-7">
        <h2 className="mb-3 px-5 font-display text-xl">Añadido recientemente</h2>
        <div className="hide-scroll flex gap-3 overflow-x-auto px-5 pb-2">
          {added.map((track) => <button type="button" key={track.id} className="w-32 shrink-0 text-left" onClick={() => void useLibraryStore.getState().playTrack(track.id, added.map((t) => t.id))}>
            <CoverArt track={track} size="hero" />
            <span className="mt-2 block truncate text-sm font-semibold">{track.title}</span>
            <span className="block truncate text-xs text-muted">{track.artist}</span>
          </button>)}
        </div>
      </section>
      </>}
    </div>
  );
}
