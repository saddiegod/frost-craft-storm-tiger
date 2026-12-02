import { categorizedPlaylists } from "@/lib/store/smart-playlists";
import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { CoverArt } from "@/components/cover-art";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { smartTrackIds, useLibraryStore } from "@/lib/store/library-store";

export const Route = createFileRoute("/_app/playlists")({
  component: PlaylistsPage,
});

function PlaylistsPage() {
  const playlists = useLibraryStore((s) => s.playlists);
  const tracks = useLibraryStore((s) => s.tracks);
  const createPlaylist = useLibraryStore((s) => s.createPlaylist);
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const smart = [...playlists.filter((p) => p.smart), ...categorizedPlaylists(tracks)];
  const user = playlists.filter((p) => !p.smart);

  return (
    <div className="pb-8">
      <PageHeader
        kicker="Listas"
        title="Playlists"
        action={
          <Button variant="subtle" onClick={() => setOpen(true)}>
            Nueva
          </Button>
        }
      />

      <section className="px-5">
        <h2 className="mb-3 text-[11px] uppercase tracking-[0.16em] text-muted">Inteligentes</h2>
        <div className="grid grid-cols-2 gap-3">
          {smart.map((playlist) => {
            const ids = playlist.smart ? smartTrackIds(playlist.smart, tracks) : playlist.trackIds;
            const cover = tracks.find((t) => t.id === ids[0]);
            return (
              <Link key={playlist.id} to="/playlists/$id" params={{ id: playlist.id }} className="pressable">
                <CoverArt track={cover} size="hero" className="w-full" rounded="rounded-md" />
                <p className="mt-2 truncate text-sm text-fg">{playlist.name}</p>
                <p className="text-xs text-muted">{ids.length} canciones</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mt-8 px-5">
        <h2 className="mb-3 text-[11px] uppercase tracking-[0.16em] text-muted">Tus listas</h2>
        {user.length === 0 ? (
          <EmptyState
            title="Sin playlists todavía."
            body="Crea una lista y añade canciones desde el menú de cada tema."
            compact
            action={
              <Button variant="subtle" onClick={() => setOpen(true)}>
                Crear playlist
              </Button>
            }
          />
        ) : (
          user.map((playlist) => {
            const cover = tracks.find((t) => t.id === playlist.trackIds[0]);
            return (
              <Link
                key={playlist.id}
                to="/playlists/$id"
                params={{ id: playlist.id }}
                className="flex items-center gap-3 py-2"
              >
                <CoverArt track={cover} size="sm" rounded="rounded-sm" />
                <span className="min-w-0">
                  <span className="block truncate text-sm text-fg">{playlist.name}</span>
                  <span className="text-xs text-muted">{playlist.trackIds.length} canciones</span>
                </span>
              </Link>
            );
          })
        )}
      </section>

      <Sheet open={open} onOpenChange={setOpen} title="Nueva playlist">
        <form
          className="flex flex-col gap-3 pb-4"
          onSubmit={async (event) => {
            event.preventDefault();
            if (saving || !name.trim()) return;
            setSaving(true);
            setError(false);
            try {
              const id = await createPlaylist(name, description);
              setName("");
              setDescription("");
              setOpen(false);
              await navigate({ to: "/playlists/$id", params: { id } });
            } catch { setError(true); }
            finally { setSaving(false); }
          }}
        >
          <input
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Nombre"
            className="h-11 rounded-md bg-elevated px-3 text-sm text-fg outline-none"
          />
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Descripción opcional"
            rows={3}
            className="rounded-md bg-elevated px-3 py-2 text-sm text-fg outline-none"
          />
          {error && <p role="alert" className="text-sm text-accent">No se pudo crear la playlist.</p>}
          <Button type="submit" disabled={saving || !name.trim()}>Crear</Button>
        </form>
      </Sheet>
    </div>
  );
}
