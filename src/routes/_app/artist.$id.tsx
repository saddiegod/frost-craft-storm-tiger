import { createFileRoute } from "@tanstack/react-router";
import { Play } from "lucide-react";
import { AlbumCard } from "@/components/album-card";
import { CoverArt } from "@/components/cover-art";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { TrackRow } from "@/components/track-row";
import { Button } from "@/components/ui/button";
import { groupAlbums, groupArtists } from "@/lib/music/library";
import { useLibraryStore } from "@/lib/store/library-store";

export const Route = createFileRoute("/_app/artist/$id")({
  component: ArtistPage,
});

function ArtistPage() {
  const { id } = Route.useParams();
  const tracks = useLibraryStore((s) => s.tracks);
  const playTrack = useLibraryStore((s) => s.playTrack);
  const decoded = decodeURIComponent(id);
  const artist = groupArtists(tracks).find((a) => a.id === decoded);

  if (!artist) {
    return (
      <div className="px-5">
        <PageHeader title="Artista" back="/library" />
        <EmptyState title="Artista no encontrado." body="Vuelve a la biblioteca." compact />
      </div>
    );
  }

  const list = artist.trackIds
    .map((tid) => tracks.find((t) => t.id === tid))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const albums = groupAlbums(list);
  const top = [...list].sort((a, b) => b.playCount - a.playCount).slice(0, 5);
  const cover = list.find((t) => t.id === artist.coverTrackId) ?? list[0];
  const ids = list.map((t) => t.id);

  return (
    <div className="pb-8">
      <PageHeader title={artist.name} back="/library" />
      <div className="px-5">
        <div className="flex items-center gap-4">
          <CoverArt track={cover} size="lg" rounded="rounded-full" />
          <div>
            <p className="font-display text-2xl text-fg">{artist.name}</p>
            <p className="text-sm text-muted">
              {list.length} canciones · {albums.length} álbumes
            </p>
            <div className="mt-3 flex gap-2">
              <Button
                onClick={() => {
                  if (ids[0]) void playTrack(ids[0], ids);
                }}
              >
                <Play className="size-4 fill-current ml-0.5" />
                Reproducir
              </Button>
              <Button
                variant="subtle"
                onClick={() => {
                  if (ids[0]) void playTrack(ids[Math.floor(Math.random() * ids.length)]!, ids);
                }}
              >
                Mix
              </Button>
            </div>
          </div>
        </div>

        {top.some((t) => t.playCount > 0) ? (
          <section className="mt-8">
            <h2 className="mb-3 font-display text-xl text-fg">Más reproducidas</h2>
            {top.map((track) => (
              <TrackRow key={track.id} track={track} queue={top.map((t) => t.id)} />
            ))}
          </section>
        ) : null}

        <section className="mt-8">
          <h2 className="mb-3 font-display text-xl text-fg">Álbumes</h2>
          <div className="hide-scroll flex gap-3 overflow-x-auto">
            {albums.map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        </section>

        <section className="mt-8">
          <h2 className="mb-3 font-display text-xl text-fg">Canciones</h2>
          {list.map((track) => (
            <TrackRow key={track.id} track={track} queue={ids} showAlbum />
          ))}
        </section>
      </div>
    </div>
  );
}
