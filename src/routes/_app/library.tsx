import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlbumCard } from "@/components/album-card";
import { EmptyState } from "@/components/empty-state";
import { ImportMusic } from "@/components/import-music";
import { PageHeader } from "@/components/page-header";
import { TrackRow } from "@/components/track-row";
import { CoverArt } from "@/components/cover-art";
import { groupAlbums, groupArtists, groupFolders, groupGenres, sortTracks } from "@/lib/music/library";
import {
  type LibraryFilter,
  type LibrarySort,
} from "@/lib/music/types";
import { useLibraryStore } from "@/lib/store/library-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/library")({
  component: LibraryPage,
});

const FILTERS: { id: LibraryFilter; label: string }[] = [
  { id: "songs", label: "Canciones" },
  { id: "artists", label: "Artistas" },
  { id: "albums", label: "Álbumes" },
  { id: "genres", label: "Géneros" },
  { id: "folders", label: "Carpetas" },
  { id: "downloads", label: "Descargas" },
];

const SORTS: { id: LibrarySort; label: string }[] = [
  { id: "title", label: "Nombre" },
  { id: "artist", label: "Artista" },
  { id: "album", label: "Álbum" },
  { id: "added", label: "Fecha añadida" },
  { id: "plays", label: "Más reproducidas" },
  { id: "duration", label: "Duración" },
];

function LibraryPage() {
  const tracks = useLibraryStore((s) => s.tracks);
  const filter = useLibraryStore((s) => s.filter);
  const sort = useLibraryStore((s) => s.sort);
  const setFilter = useLibraryStore((s) => s.setFilter);
  const setSort = useLibraryStore((s) => s.setSort);
  const sorted = useMemo(() => sortTracks(tracks, sort), [tracks, sort]);
  const ids = useMemo(() => sorted.map((t) => t.id), [sorted]);
  const letterOf = (title: string) => {
    const letter = title.normalize("NFD").replace(/\p{M}/gu, "").trim().charAt(0).toUpperCase();
    return /^[A-Z]$/.test(letter) ? letter : "#";
  };
  const indexEntries = new Map<string, string>();
  if (sort === "title") {
    for (const track of sorted) {
      const letter = letterOf(track.title);
      if (!indexEntries.has(letter)) indexEntries.set(letter, track.id);
    }
  }
  const letters = [...indexEntries.keys()];

  return (
    <div className="pb-8">
      <PageHeader kicker="Biblioteca" title="Tu música" action={<ImportMusic variant="subtle" label="Añadir" />} />

      <div className="hide-scroll flex gap-2 overflow-x-auto px-5">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={cn(
              "h-9 shrink-0 rounded-full px-3 text-sm",
              filter === item.id ? "bg-accent text-accent-fg" : "bg-elevated text-muted",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {filter === "songs" || filter === "downloads" ? (
        <div className="mt-4 flex items-center justify-between px-5">
          <p className="text-xs text-muted">{tracks.length} en este dispositivo</p>
          <label className="text-xs text-muted">
            Ordenar
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as LibrarySort)}
              className="ml-2 rounded-full bg-elevated px-2 py-1 text-xs text-fg outline-none"
            >
              {SORTS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      ) : null}

      <div className="mt-4 px-5">
        {tracks.length === 0 ? (
          <EmptyState
            title="Todavía no hay canciones."
            body="Añade archivos MP3, M4A, AAC, FLAC o WAV para llenar esta biblioteca."
            action={<ImportMusic />}
            compact
          />
        ) : null}

        {filter === "songs" || filter === "downloads"
          ? <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                {sorted.map((track) => <div key={track.id} id={indexEntries.get(letterOf(track.title)) === track.id ? "shine-letter-" + letterOf(track.title) : undefined}>
                  <TrackRow track={track} queue={ids} showAlbum />
                </div>)}
              </div>
              {sort === "title" && letters.length > 1 && <nav aria-label="Índice alfabético" className="sticky top-2 max-h-[55dvh] overflow-y-auto">
                {letters.map((letter) => <button key={letter} className="block min-h-7 min-w-8 text-xs text-accent" onClick={() => document.getElementById("shine-letter-" + letter)?.scrollIntoView({ block: "start" })}>{letter}</button>)}
              </nav>}
            </div>
          : null}

        {filter === "albums" ? (
          <div className="grid grid-cols-2 gap-4">
            {groupAlbums(tracks).map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        ) : null}

        {filter === "artists"
          ? groupArtists(tracks).map((artist) => {
              const cover = tracks.find((t) => t.id === artist.coverTrackId);
              return (
                <Link
                  key={artist.id}
                  to="/artist/$id"
                  params={{ id: encodeURIComponent(artist.id) }}
                  className="flex items-center gap-3 py-2"
                >
                  <CoverArt track={cover} size="sm" rounded="rounded-full" />
                  <span>
                    <span className="block text-sm text-fg">{artist.name}</span>
                    <span className="text-xs text-muted">
                      {artist.trackIds.length} canciones · {artist.albumIds.length} álbumes
                    </span>
                  </span>
                </Link>
              );
            })
          : null}

        {filter === "genres"
          ? groupGenres(tracks).map((genre) => (
              <div key={genre.name} className="border-b border-border py-3">
                <p className="text-sm text-fg">{genre.name}</p>
                <p className="text-xs text-muted">{genre.trackIds.length} canciones</p>
              </div>
            ))
          : null}

        {filter === "folders"
          ? groupFolders(tracks).map((folder) => (
              <div key={folder.name} className="border-b border-border py-3">
                <p className="text-sm text-fg">{folder.name}</p>
                <p className="text-xs text-muted">{folder.trackIds.length} archivos locales</p>
              </div>
            ))
          : null}
      </div>
    </div>
  );
}
