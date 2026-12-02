import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLibraryStore } from "@/lib/store/library-store";

export function PlaylistPicker({ trackId, onDone }: { trackId: string; onDone: () => void }) {
  const lists = useLibraryStore((state) => state.playlists).filter((playlist) => !playlist.smart);
  const [name, setName] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function save(action: () => Promise<unknown>) {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      await action();
      onDone();
    } catch {
      setError("No se pudo guardar la playlist. Intenta de nuevo.");
      setPending(false);
    }
  }
  return (
    <div className="pb-5">
      <form className="mb-4 flex gap-2" onSubmit={(event) => {
        event.preventDefault();
        if (name.trim()) void save(() => useLibraryStore.getState().createPlaylist(name, "", [trackId]));
      }}>
        <input aria-label="Nombre de la playlist" required placeholder="Nueva playlist" value={name}
          onChange={(event) => setName(event.target.value)} className="min-w-0 flex-1 rounded-full bg-elevated px-4 text-sm" />
        <Button type="submit" disabled={pending || !name.trim()}>Crear y añadir</Button>
      </form>
      {error && <p role="alert" className="text-sm text-accent">{error}</p>}
      <ul>
        {lists.map((list) => {
          const added = list.trackIds.includes(trackId);
          return <li key={list.id}><button type="button" disabled={pending || added}
            className="flex min-h-12 w-full items-center justify-between gap-2 border-b border-white/10 text-left text-sm"
            onClick={() => void save(() => useLibraryStore.getState().addToPlaylist(list.id, trackId))}>
            <span>{list.name}</span><span className="text-muted">{added ? "Añadida" : list.trackIds.length}</span>
          </button></li>;
        })}
      </ul>
    </div>
  );
}
