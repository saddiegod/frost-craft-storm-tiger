import { createFileRoute, Link } from "@tanstack/react-router";
import { Play, Shuffle } from "lucide-react";
import { CoverArt } from "@/components/cover-art";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { TrackRow } from "@/components/track-row";
import { Button } from "@/components/ui/button";
import { groupAlbums } from "@/lib/music/library";
import { artistKey } from "@/lib/music/types";
import { useLibraryStore } from "@/lib/store/library-store";
import { formatTime } from "@/lib/utils";

export const Route = createFileRoute("/_app/album/$id")({
  component: AlbumPage,
});

function AlbumPage() {
  const { id } = Route.useParams();
  const tracks = useLibraryStore((s) => s.tracks);
  const playTrack = useLibraryStore((s) => s.playTrack);
  const decoded = decodeURIComponent(id);
  const album = groupAlbums(tracks).find((a) => a.id === decoded);

  if (!album) {
    return (
      <div className="px-5">
        <PageHeader title="Álbum" back="/library" />
        <EmptyState title="Álbum no encontrado." body="Vuelve a la biblioteca." compact />
      </div>
    );
  }

  const list = album.trackIds
    .map((tid) => tracks.find((t) => t.id === tid))
    .filter((t): t is NonNullable<typeof t> => Boolean(t))
    .sort((a, b) => (a.trackNumber ?? 999) - (b.trackNumber ?? 999));
  const ids = list.map((t) => t.id);
  const cover = list.find((t) => t.hasCover) ?? list[0];

  return (
    <div className="pb-8">
      <PageHeader title={album.title} back="/library" />
      <div className="px-5">
        <CoverArt track={cover} size="hero" rounded="rounded-lg" className="mx-auto max-w-[240px]" />
        <p className="mt-5 text-center font-display text-2xl text-fg">{album.title}</p>
        <Link
          to="/artist/$id"
          params={{ id: encodeURIComponent(artistKey(album.artist)) }}
          className="mt-1 block text-center text-sm text-muted"
        >
          {album.artist}
        </Link>
        <p className="mt-1 text-center text-xs text-faint">
          {album.year ? `${album.year} · ` : ""}
          {list.length} canciones · {formatTime(album.duration)}
        </p>
        <div className="mt-5 flex justify-center gap-2">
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
              const shuffled = [...ids].sort(() => Math.random() - 0.5);
              if (shuffled[0]) void playTrack(shuffled[0], shuffled);
            }}
          >
            <Shuffle className="size-4" />
            Aleatorio
          </Button>
        </div>
        <div className="mt-6">
          {list.map((track, i) => (
            <TrackRow key={track.id} track={track} queue={ids} index={track.trackNumber ?? i + 1} />
          ))}
        </div>
      </div>
    </div>
  );
}
