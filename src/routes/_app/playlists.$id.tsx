import { categorizedPlaylists } from "@/lib/store/smart-playlists";
import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Play, Shuffle, Trash2 } from "lucide-react";
import { CoverArt } from "@/components/cover-art";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { TrackRow } from "@/components/track-row";
import { Button } from "@/components/ui/button";
import { smartTrackIds, useLibraryStore } from "@/lib/store/library-store";
import { formatTime } from "@/lib/utils";

export const Route = createFileRoute("/_app/playlists/$id")({
  component: PlaylistDetail,
});

function PlaylistDetail() {
  const { id } = Route.useParams();
  const playlists = useLibraryStore((s) => s.playlists);
  const tracks = useLibraryStore((s) => s.tracks);
  const playTrack = useLibraryStore((s) => s.playTrack);
  const updatePlaylist = useLibraryStore((s) => s.updatePlaylist);
  const deletePlaylist = useLibraryStore((s) => s.deletePlaylist);
  const removeFromPlaylist = useLibraryStore((s) => s.removeFromPlaylist);
  const reorderPlaylist = useLibraryStore((s) => s.reorderPlaylist);
  const navigate = useNavigate();
  const playlist = playlists.find((p) => p.id === id) ?? categorizedPlaylists(tracks).find((p) => p.id === id);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(playlist?.name ?? "");
  const [description, setDescription] = useState(playlist?.description ?? "");

  if (!playlist) {
    return (
      <div className="px-5">
        <PageHeader title="Playlist" back="/playlists" />
        <EmptyState title="No existe esta lista." body="Puede que la hayas eliminado." compact />
      </div>
    );
  }

  const ids = playlist.smart ? smartTrackIds(playlist.smart, tracks) : playlist.trackIds;
  const list = ids.map((tid) => tracks.find((t) => t.id === tid)).filter((t): t is NonNullable<typeof t> => Boolean(t));
  const cover = list[0];
  const duration = list.reduce((sum, t) => sum + t.duration, 0);

  return (
    <div className="pb-8">
      <PageHeader title={playlist.name} back="/playlists" />
      <div className="px-5">
        <div className="flex gap-4">
          <CoverArt track={cover} size="lg" rounded="rounded-md" />
          <div className="min-w-0">
            {playlist.smart ? (
              <p className="text-[11px] uppercase tracking-[0.16em] text-muted">Lista inteligente</p>
            ) : null}
            <p className="mt-2 text-sm text-muted">
              {list.length} canciones · {formatTime(duration)}
            </p>
            {playlist.description ? <p className="mt-2 text-sm text-muted">{playlist.description}</p> : null}
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          <Button
            disabled={list.length === 0}
            onClick={() => {
              if (list[0]) void playTrack(list[0].id, ids);
            }}
          >
            <Play className="size-4 fill-current ml-0.5" />
            Reproducir
          </Button>
          <Button
            variant="subtle"
            disabled={list.length === 0}
            onClick={() => {
              const shuffled = [...ids].sort(() => Math.random() - 0.5);
              if (shuffled[0]) void playTrack(shuffled[0], shuffled);
            }}
          >
            <Shuffle className="size-4" />
            Aleatorio
          </Button>
        </div>

        {!playlist.smart ? (
          <div className="mt-4 flex gap-2">
            <Button variant="ghost" onClick={() => setEditing((v) => !v)}>
              {editing ? "Cerrar" : "Editar"}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                void deletePlaylist(playlist.id);
                void navigate({ to: "/playlists" });
              }}
            >
              <Trash2 className="size-4" />
              Eliminar
            </Button>
          </div>
        ) : null}

        {editing ? (
          <form
            className="mt-4 flex flex-col gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              void updatePlaylist(playlist.id, { name, description });
              setEditing(false);
            }}
          >
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="h-11 rounded-md bg-elevated px-3 text-sm text-fg outline-none"
            />
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={2}
              className="rounded-md bg-elevated px-3 py-2 text-sm text-fg outline-none"
            />
            <Button type="submit">Guardar</Button>
          </form>
        ) : null}

        <div className="mt-6">
          {list.length === 0 ? (
            <EmptyState
              title="Lista vacía."
              body="Mantén pulsada una canción y elige Añadir a playlist."
              compact
            />
          ) : (
            list.map((track, index) => (
              <div key={track.id} className="flex items-center gap-1">
                <div className="min-w-0 flex-1">
                  <TrackRow track={track} queue={ids} />
                </div>
                {!playlist.smart ? (
                  <div className="flex flex-col">
                    <button
                      type="button"
                      className="grid size-8 place-items-center text-faint"
                      disabled={index === 0}
                      onClick={() => void reorderPlaylist(playlist.id, index, index - 1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="grid size-8 place-items-center text-faint"
                      disabled={index === list.length - 1}
                      onClick={() => void reorderPlaylist(playlist.id, index, index + 1)}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="grid size-8 place-items-center text-heart"
                      onClick={() => void removeFromPlaylist(playlist.id, track.id)}
                    >
                      ×
                    </button>
                  </div>
                ) : null}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
