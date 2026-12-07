import { useDeferredValue, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { TrackRow } from "@/components/track-row";
import { CoverArt } from "@/components/cover-art";
import { groupAlbums, groupArtists, matchesQuery } from "@/lib/music/library";
import { useLibraryStore } from "@/lib/store/library-store";

export const Route = createFileRoute("/_app/search")({
  component: SearchPage,
});

function SearchPage() {
  const tracks = useLibraryStore((s) => s.tracks);
  const playlists = useLibraryStore((s) => s.playlists);
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query.trim());
  const albumIndex = useMemo(() => groupAlbums(tracks), [tracks]);
  const artistIndex = useMemo(() => groupArtists(tracks), [tracks]);

  const results = useMemo(() => {
    if (!q) return { songHits: [], albums: [], artists: [], lists: [], genres: [] };
    const songHits = tracks.filter((t) => matchesQuery(t, q));
    const albums = albumIndex.filter(
      (a) => a.title.toLowerCase().includes(q.toLowerCase()) || a.artist.toLowerCase().includes(q.toLowerCase()),
    );
    const artists = artistIndex.filter((a) => a.name.toLowerCase().includes(q.toLowerCase()));
    const lists = playlists.filter(
      (p) => p.name.toLowerCase().includes(q.toLowerCase()) || p.description.toLowerCase().includes(q.toLowerCase()),
    );
    const genres = [...new Set(tracks.map((t) => t.genre).filter((g) => g && g.toLowerCase().includes(q.toLowerCase())))];
    return { songHits, albums, artists, lists, genres };
  }, [tracks, playlists, albumIndex, artistIndex, q]);

  return (
    <div className="pb-8">
      <PageHeader kicker="Explorar" title="Buscar" />
      <div className="px-5">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Canciones, artistas, álbumes, playlists"
          className="h-12 w-full rounded-full bg-elevated px-4 text-sm text-fg outline-none shadow-[0_0_0_1px_rgb(243_241_236/0.08)]"
        />

        {!q ? (
          <EmptyState
            title="Escribe para buscar."
            body="La búsqueda es instantánea y se queda en este dispositivo."
            compact
          />
        ) : results.songHits.length + results.albums.length + results.artists.length + results.lists.length === 0 ? (
          <EmptyState title="Sin resultados." body={`Nada coincide con “${q}”.`} compact />
        ) : (
          <div className="mt-6 space-y-8">
            {results.songHits.length > 0 ? (
              <section>
                <h2 className="mb-2 font-display text-xl text-fg">Canciones</h2>
                {results.songHits.slice(0, 12).map((track) => (
                  <TrackRow key={track.id} track={track} queue={results.songHits.map((t) => t.id)} showAlbum />
                ))}
              </section>
            ) : null}
            {results.artists.length > 0 ? (
              <section>
                <h2 className="mb-2 font-display text-xl text-fg">Artistas</h2>
                {results.artists.map((artist) => {
                  const cover = tracks.find((t) => t.id === artist.coverTrackId);
                  return (
                    <Link
                      key={artist.id}
                      to="/artist/$id"
                      params={{ id: encodeURIComponent(artist.id) }}
                      className="flex items-center gap-3 py-2"
                    >
                      <CoverArt track={cover} size="xs" rounded="rounded-full" />
                      <span className="text-sm text-fg">{artist.name}</span>
                    </Link>
                  );
                })}
              </section>
            ) : null}
            {results.albums.length > 0 ? (
              <section>
                <h2 className="mb-2 font-display text-xl text-fg">Álbumes</h2>
                {results.albums.map((album) => {
                  const cover = tracks.find((t) => t.id === album.coverTrackId);
                  return (
                    <Link
                      key={album.id}
                      to="/album/$id"
                      params={{ id: encodeURIComponent(album.id) }}
                      className="flex items-center gap-3 py-2"
                    >
                      <CoverArt track={cover} size="xs" rounded="rounded-sm" />
                      <span>
                        <span className="block text-sm text-fg">{album.title}</span>
                        <span className="text-xs text-muted">{album.artist}</span>
                      </span>
                    </Link>
                  );
                })}
              </section>
            ) : null}
            {results.lists.length > 0 ? (
              <section>
                <h2 className="mb-2 font-display text-xl text-fg">Playlists</h2>
                {results.lists.map((playlist) => (
                  <Link
                    key={playlist.id}
                    to="/playlists/$id"
                    params={{ id: playlist.id }}
                    className="block py-3 text-sm text-fg"
                  >
                    {playlist.name}
                  </Link>
                ))}
              </section>
            ) : null}
            {results.genres.length > 0 ? (
              <section>
                <h2 className="mb-2 font-display text-xl text-fg">Géneros</h2>
                {results.genres.map((genre) => (
                  <p key={genre} className="py-2 text-sm text-fg">
                    {genre}
                  </p>
                ))}
              </section>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
