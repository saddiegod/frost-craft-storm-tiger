import { PlaylistPicker } from "./playlist-picker";
import { useNavigate } from "@tanstack/react-router";
import { Sheet } from "@/components/ui/sheet";
import { CoverArt } from "@/components/cover-art";
import { useLibraryStore } from "@/lib/store/library-store";
import { albumKey, artistKey } from "@/lib/music/types";

export function ContextSheet() {
  const context = useLibraryStore((s) => s.context);
  const setContext = useLibraryStore((s) => s.setContext);
  const tracks = useLibraryStore((s) => s.tracks);
  const playTrack = useLibraryStore((s) => s.playTrack);
  const playNext = useLibraryStore((s) => s.playNext);
  const addToQueue = useLibraryStore((s) => s.addToQueue);
  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
  const setPlaylistPickerFor = useLibraryStore((s) => s.setPlaylistPickerFor);
  const shareTrack = useLibraryStore((s) => s.shareTrack);
  const setShowInfo = useLibraryStore((s) => s.setShowInfo);
  const deleteFromLibrary = useLibraryStore((s) => s.deleteFromLibrary);
  const navigate = useNavigate();
  const track = context?.type === "track" ? tracks.find((t) => t.id === context.id) : undefined;
  const pickerId = useLibraryStore((s) => s.playlistPickerFor);
  const open = Boolean(track || pickerId);

  const close = () => { setContext(null); setPlaylistPickerFor(null); };

  const items = track
    ? [
        {
          label: "Reproducir",
          onClick: () => {
            void playTrack(track.id);
            close();
          },
        },
        {
          label: "Reproducir después",
          onClick: () => {
            playNext(track.id);
            close();
          },
        },
        {
          label: "Añadir a cola",
          onClick: () => {
            addToQueue(track.id);
            close();
          },
        },
        {
          label: "Añadir a playlist",
          onClick: () => {
            setPlaylistPickerFor(track.id);
            setContext(null);
          },
        },
        {
          label: track.favorite ? "Quitar de favoritos" : "Favorito",
          onClick: () => {
            void toggleFavorite(track.id);
            close();
          },
        },
        {
          label: "Ver álbum",
          onClick: () => {
            void navigate({ to: "/album/$id", params: { id: encodeURIComponent(albumKey(track.artist, track.album)) } });
            close();
          },
        },
        {
          label: "Ver artista",
          onClick: () => {
            void navigate({ to: "/artist/$id", params: { id: encodeURIComponent(artistKey(track.artist)) } });
            close();
          },
        },
        {
          label: "Compartir",
          onClick: () => {
            void shareTrack(track.id);
            close();
          },
        },
        {
          label: "Información",
          onClick: () => {
            setShowInfo(true, track.id);
            close();
          },
        },
        {
          label: "Eliminar de biblioteca",
          danger: true,
          onClick: () => {
            void deleteFromLibrary(track.id);
            close();
          },
        },
      ]
    : [];

  return (
    <Sheet open={open} onOpenChange={(next) => !next && close()} title={pickerId ? "Añadir a playlist" : track?.title ?? "Opciones"}>
      {pickerId ? <PlaylistPicker key={pickerId} trackId={pickerId} onDone={close} /> : <>
      {track ? (
        <div className="mb-4 flex items-center gap-3">
          <CoverArt track={track} size="sm" rounded="rounded-sm" />
          <div className="min-w-0">
            <p className="truncate text-sm text-fg">{track.title}</p>
            <p className="truncate text-xs text-muted">
              {track.artist} · {track.album}
            </p>
          </div>
        </div>
      ) : null}
      <ul className="pb-4">
        {items.map((item) => (
          <li key={item.label}>
            <button
              type="button"
              onClick={item.onClick}
              className={`flex h-12 w-full items-center text-left text-sm ${item.danger ? "text-heart" : "text-fg"}`}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
      </>}
    </Sheet>
  );
}
