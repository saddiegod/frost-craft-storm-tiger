import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { AlbumCard } from "@/components/album-card";
import { EmptyState } from "@/components/empty-state";
import { ImportMusic } from "@/components/import-music";
import { PageHeader } from "@/components/page-header";
import { TrackRow } from "@/components/track-row";
import { Button } from "@/components/ui/button";
import { groupAlbums, recommend } from "@/lib/music/library";
import { useLibraryStore } from "@/lib/store/library-store";
import { greetingForHour } from "@/lib/utils";

export const Route = createFileRoute("/_app/")({
  component: HomePage,
});

function HomePage() {
  const tracks = useLibraryStore((s) => s.tracks);
  const loadDemos = useLibraryStore((s) => s.loadDemos);
  const importing = useLibraryStore((s) => s.importing);
  const [kicker, setKicker] = useState("Hoy");

  useEffect(() => {
    setKicker(greetingForHour(new Date().getHours()));
  }, []);

  const recentPlayed = [...tracks]
    .filter((t) => t.lastPlayedAt)
    .sort((a, b) => (b.lastPlayedAt ?? 0) - (a.lastPlayedAt ?? 0))
    .slice(0, 12);
  const recentAlbums = groupAlbums(recentPlayed.length ? recentPlayed : tracks).slice(0, 10);
  const favorites = tracks.filter((t) => t.favorite).slice(0, 8);
  const added = [...tracks].sort((a, b) => b.addedAt - a.addedAt).slice(0, 8);
  const forYou = recommend(tracks, 8);
  const playTrack = useLibraryStore((s) => s.playTrack);
  const ids = tracks.map((t) => t.id);

  const genres = Array.from(new Set(tracks.map(t => t.genre).filter(Boolean)));
  const topGenres = genres.slice(0, 6);

  if (tracks.length === 0) {
    return (
      <div className="px-5">
        <PageHeader kicker="SHINE" title="Inicio" />
        <EmptyState
          title="Tu biblioteca está esperando."
          body="Importa los archivos que ya tienes en tu teléfono. Nada se sube a ningún servidor."
          action={
            <div className="flex flex-col items-start gap-3">
              <ImportMusic />
              <Button variant="ghost" disabled={importing} onClick={() => void loadDemos()}>
                Explorar con piezas de demostración
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="pb-8">
      <PageHeader kicker={kicker} title="SHINE 1" action={<ImportMusic variant="subtle" label="Añadir" />} />

      {recentAlbums.length > 0 ? (
        <section className="mt-2">
          <div className="mb-3 px-5">
            <h2 className="font-display text-xl text-fg">Escuchado recientemente</h2>
          </div>
          <div className="hide-scroll flex gap-3 overflow-x-auto px-5">
            {recentAlbums.map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-8 px-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl text-fg">Tus canciones</h2>
          <Link to="/library" className="text-xs text-muted">
            Ver todo
          </Link>
        </div>
        <div>
          {tracks.slice(0, 6).map((track) => (
            <TrackRow key={track.id} track={track} queue={ids} showAlbum />
          ))}
        </div>
      </section>

      <section className="mt-8 px-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-xl text-fg">
            <Heart className="size-4 text-heart" />
            Favoritos
          </h2>
          <Link to="/playlists/$id" params={{ id: "smart_favorites" }} className="text-xs text-muted">
            Ver todo
          </Link>
        </div>
        {favorites.length === 0 ? (
          <p className="text-sm text-muted">Marca canciones con el corazón para verlas aquí.</p>
        ) : (
          favorites.map((track) => <TrackRow key={track.id} track={track} queue={favorites.map((t) => t.id)} />)
        )}
      </section>

      <section className="mt-8 px-5">
        <h2 className="mb-3 font-display text-xl text-fg">Añadido recientemente</h2>
        {added.map((track) => (
          <TrackRow key={track.id} track={track} queue={added.map((t) => t.id)} showAlbum />
        ))}
      </section>

      {forYou.length > 0 ? (
        <section className="mt-8 px-5">
          <h2 className="mb-3 font-display text-xl text-fg">Para ti</h2>
          <p className="mb-3 text-xs text-muted">Basado en favoritos, historial y reproducciones de esta biblioteca.</p>
          {forYou.map((track) => (
            <TrackRow key={track.id} track={track} queue={forYou.map((t) => t.id)} showAlbum />
          ))}
        </section>
      ) : null}

      {topGenres.length > 0 ? (
        <section className="mt-8 px-5">
          <h2 className="mb-3 font-display text-xl text-fg">Mixes</h2>
          <div className="grid grid-cols-2 gap-3">
            {topGenres.map(genre => (
              <Button
                key={genre}
                variant="subtle"
                onClick={() => {
                  const genreIds = tracks.filter(t => t.genre === genre).map(t => t.id);
                  if (genreIds[0]) void playTrack(genreIds[Math.floor(Math.random() * genreIds.length)]!, genreIds);
                }}
                className="justify-start px-4 overflow-hidden"
              >
                <span className="truncate">{genre}</span>
              </Button>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
