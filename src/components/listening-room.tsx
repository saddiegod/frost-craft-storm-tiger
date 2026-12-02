import { useMemo, useState } from "react";
import { Bookmark, Check, Play } from "lucide-react";
import { CoverArt } from "@/components/cover-art";
import { fitSession, suggestSessions, type Session } from "@/lib/music/sessions";
import type { Track } from "@/lib/music/types";
import { useLibraryStore } from "@/lib/store/library-store";

export function ListeningRoom({ tracks }: { tracks: Track[] }) {
  const suggestions = useMemo(() => suggestSessions(tracks), [tracks]);
  return (
    <section className="mx-5 mt-4" aria-labelledby="listening-room-title">
      <div className="shine-kicker">Hecho con tu biblioteca</div>
      <h2 id="listening-room-title" className="font-display text-3xl">Sala de escucha</h2>
      {suggestions.length ? (
        <div className="hide-scroll -mx-5 mt-4 flex snap-x gap-3 overflow-x-auto px-5 pb-2">
          {suggestions.map((session) => <SessionCard key={session.id} session={session} />)}
        </div>
      ) : <p className="mt-2 text-sm text-muted">Añade más canciones para descubrir sesiones.</p>}
    </section>
  );
}

function SessionCard({ session }: { session: Session }) {
  const [minutes, setMinutes] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const playlists = useLibraryStore((s) => s.playlists);
  const create = useLibraryStore((s) => s.createPlaylist);
  const play = useLibraryStore((s) => s.playTrack);
  const selected = fitSession(session.tracks, minutes);
  const ids = selected.map((track) => track.id);
  const title = minutes ? session.title + " · " + minutes + " min" : session.title;
  const saved = playlists.some((p) => p.name === title && p.trackIds.join() === ids.join());
  const seconds = selected.reduce((total, track) => total + track.duration, 0);
  return (
    <article className="shine-session w-[min(295px,82vw)] shrink-0 snap-center p-4">
      <div className="flex items-center gap-3">
        <CoverArt track={session.tracks[0]} size="md" rounded="rounded-xl" />
        <div className="min-w-0">
          <p className="shine-kicker">{session.reason}</p>
          <h3 className="break-words font-display text-2xl leading-tight">{session.title}</h3>
        </div>
      </div>
      <div className="mt-4 flex gap-1" role="group" aria-label="Tiempo disponible">
        {[null, 15, 30, 60].map((option) => (
          <button key={option ?? "all"} type="button" className="shine-chip" aria-pressed={minutes === option}
            onClick={() => { setMinutes(option); setError(false); }}>
            {option ? option + " min" : "Todo"}
          </button>
        ))}
      </div>
      <p className="my-3 min-h-5 text-sm text-muted" aria-live="polite">
        {ids.length ? `${ids.length} canciones${seconds > 0 ? " · " + Math.floor(seconds / 60) + " min " + String(Math.floor(seconds % 60)).padStart(2, "0") + " s" : ""}` : "No caben canciones en este tiempo"}
      </p>
      <div className="flex gap-2">
        <button type="button" className="shine-session-play" disabled={!ids.length} onClick={() => { if (ids[0]) void play(ids[0], ids, { repeat: "off" }); }}>
          <Play className="size-4 fill-current" /> Escuchar
        </button>
        <button type="button" className="shine-chip inline-flex items-center gap-1.5" disabled={saved || saving || !ids.length}
          onClick={async () => {
            setSaving(true);
            setError(false);
            try { await create(title, session.reason, ids); }
            catch { setError(true); }
            finally { setSaving(false); }
          }}>
          {saved ? <Check className="size-4" /> : <Bookmark className="size-4" />}
          {saved ? "Guardada" : saving ? "Guardando" : "Guardar"}
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-accent">No se pudo guardar. Intenta de nuevo.</p>}
    </article>
  );
}
