import { Link } from "@tanstack/react-router";
import { CoverArt } from "@/components/cover-art";
import { useLibraryStore } from "@/lib/store/library-store";
import type { AlbumGroup } from "@/lib/music/types";

export function AlbumCard({ album }: { album: AlbumGroup }) {
  const tracks = useLibraryStore((s) => s.tracks);
  const coverTrack = tracks.find((t) => t.id === album.coverTrackId) ?? tracks.find((t) => album.trackIds.includes(t.id));

  return (
    <Link
      to="/album/$id"
      params={{ id: encodeURIComponent(album.id) }}
      className="w-[8.5rem] shrink-0 pressable"
    >
      <CoverArt track={coverTrack} size="lg" rounded="rounded-md" className="w-[8.5rem] h-[8.5rem]" />
      <p className="mt-2 truncate text-sm text-fg">{album.title}</p>
      <p className="truncate text-xs text-muted">{album.artist}</p>
    </Link>
  );
}
