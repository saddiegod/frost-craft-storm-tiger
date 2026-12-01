import { useEffect, useRef, useState } from "react";
import { EQ_BANDS, EQ_PRESETS, SLEEP_OPTIONS, type EqPresetId } from "@/lib/music/types";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useLibraryStore } from "@/lib/store/library-store";
import { formatBytes, formatTime, formatAddedDate, cn } from "@/lib/utils";
import { audioEngine } from "@/lib/music/audio-engine";

export function PlayerOverlays() {
  return (
    <>
      <EqSheet />
      <LyricsSheet />
      <SleepSheet />
      <InfoSheet />
      <PlaylistPicker />
    </>
  );
}

function EqSheet() {
  const open = useLibraryStore((s) => s.showEq);
  const setOpen = useLibraryStore((s) => s.setShowEq);
  const settings = useLibraryStore((s) => s.settings);
  const setEq = useLibraryStore((s) => s.setEq);
  const graph = typeof window !== "undefined" ? audioEngine.hasGraph() : false;

  return (
    <Sheet open={open} onOpenChange={setOpen} title="Ecualizador">
      <p className="mb-4 text-sm text-muted">
        {graph
          ? "Los presets procesan el audio en este dispositivo con Web Audio."
          : "El procesamiento se activa al reproducir. Si el navegador bloquea Web Audio, el preset se guarda para más adelante."}
      </p>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(EQ_PRESETS) as EqPresetId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setEq(id)}
            className={cn(
              "h-9 rounded-full px-3 text-sm",
              settings.eqPreset === id ? "bg-accent text-accent-fg" : "bg-elevated text-fg",
            )}
          >
            {EQ_PRESETS[id].label}
          </button>
        ))}
      </div>
      <div className="mt-6 flex h-40 items-end justify-between gap-2 px-1">
        {EQ_BANDS.map((freq, i) => (
          <label key={freq} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
            <input
              type="range"
              min={-12}
              max={12}
              step={1}
              value={settings.eqGains[i] ?? 0}
              onChange={(event) => {
                const next = [...settings.eqGains];
                next[i] = Number(event.target.value);
                setEq("flat", next);
              }}
              className="h-28 w-6 accent-accent"
              style={{ writingMode: "vertical-lr", direction: "rtl" }}
            />
            <span className="text-[10px] text-faint">{freq >= 1000 ? `${freq / 1000}k` : freq}</span>
          </label>
        ))}
      </div>
    </Sheet>
  );
}

function LyricsSheet() {
  const open = useLibraryStore((s) => s.showLyrics);
  const setOpen = useLibraryStore((s) => s.setShowLyrics);
  const tracks = useLibraryStore((s) => s.tracks);
  const currentId = useLibraryStore((s) => s.currentId);
  const currentTime = useLibraryStore((s) => s.currentTime);
  const setLyrics = useLibraryStore((s) => s.setLyrics);
  const track = tracks.find((t) => t.id === currentId);
  const [draft, setDraft] = useState("");

  const activeLine = useRef<HTMLParagraphElement>(null);
  const lines = parseLrc(track?.lyrics ?? "");
  const activeIndex = lines.reduce((active, line, index) => line.at <= currentTime ? index : active, -1);
  useEffect(() => {
    if (open) activeLine.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [activeIndex, open]);
  if (!track) return null;

  return (
    <Sheet open={open} onOpenChange={setOpen} title="Letra">
      <label className="mb-4 inline-flex min-h-11 cursor-pointer items-center rounded-full bg-elevated px-4 text-sm focus-within:outline">
        Importar .lrc
        <input type="file" accept=".lrc,text/plain" className="sr-only" onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file && file.size <= 512_000) void file.text().then((lyrics) => setLyrics(track.id, lyrics)).catch(() => {});
        }} />
      </label>
      {lines.length > 0 ? (
        <div className="space-y-3 pb-6">
          {lines.map((line, i) => {
            const active = i === activeIndex;
            return (
              <p ref={active ? activeLine : undefined} key={`${line.at}-${i}`} className={cn("text-base leading-relaxed", active ? "text-fg" : "text-muted")}>
                {line.text}
              </p>
            );
          })}
        </div>
      ) : track.lyrics ? (
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-fg">{track.lyrics}</p>
      ) : (
        <div className="pb-4">
          <p className="text-sm text-muted">
            Esta canción no tiene letra. Pégala aquí. Si usas formato LRC con tiempos, se sincronizará durante la
            reproducción.
          </p>
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            rows={8}
            className="mt-4 w-full rounded-md bg-elevated p-3 text-sm text-fg outline-none shadow-[0_0_0_1px_rgb(243_241_236/0.1)]"
            placeholder="Pega la letra o un archivo LRC…"
          />
          <Button
            className="mt-3"
            onClick={() => {
              void setLyrics(track.id, draft);
              setDraft("");
            }}
          >
            Guardar letra
          </Button>
        </div>
      )}
    </Sheet>
  );
}

function parseLrc(raw: string): { at: number; text: string }[] {
  const lines: { at: number; text: string }[] = [];
  for (const line of raw.split("\n")) {
    const match = line.match(/\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\](.*)/);
    if (!match) continue;
    const min = Number(match[1]);
    const sec = Number(match[2]);
    const ms = Number((match[3] ?? "0").padEnd(3, "0"));
    lines.push({ at: min * 60 + sec + ms / 1000, text: match[4]!.trim() });
  }
  return lines;
}

function SleepSheet() {
  const open = useLibraryStore((s) => s.showSleep);
  const setOpen = useLibraryStore((s) => s.setShowSleep);
  const setSleep = useLibraryStore((s) => s.setSleep);
  const sleepUntil = useLibraryStore((s) => s.sleepUntil);
  const sleepEnd = useLibraryStore((s) => s.sleepEndOfTrack);

  return (
    <Sheet open={open} onOpenChange={setOpen} title="Temporizador">
      <p className="mb-4 text-sm text-muted">
        {sleepEnd
          ? "Se detendrá al terminar esta canción."
          : sleepUntil
            ? `Activo · queda ${Math.max(1, Math.round((sleepUntil - Date.now()) / 60000))} min`
            : "La reproducción se detendrá automáticamente."}
      </p>
      <div className="grid grid-cols-3 gap-2">
        {SLEEP_OPTIONS.map((min) => (
          <button
            key={min}
            type="button"
            onClick={() => setSleep(min)}
            className="h-12 rounded-md bg-elevated text-sm text-fg"
          >
            {min} min
          </button>
        ))}
        <button type="button" onClick={() => setSleep("end")} className="h-12 rounded-md bg-elevated text-sm text-fg">
          Fin de la canción
        </button>
        <button type="button" onClick={() => setSleep(null)} className="h-12 rounded-md bg-elevated text-sm text-muted">
          Cancelar
        </button>
      </div>
    </Sheet>
  );
}

function InfoSheet() {
  const open = useLibraryStore((s) => s.showInfo);
  const setOpen = useLibraryStore((s) => s.setShowInfo);
  const tracks = useLibraryStore((s) => s.tracks);
  const currentId = useLibraryStore((s) => s.currentId);
  const infoTrackId = useLibraryStore((s) => s.infoTrackId);
  const id = infoTrackId ?? currentId;
  const track = tracks.find((t) => t.id === id);
  if (!track) return null;

  const rows: Array<[string, string]> = [
    ["Título", track.title],
    ["Artista", track.artist],
    ["Álbum", track.album],
    ["Género", track.genre || "—"],
    ["Año", track.year ? String(track.year) : "—"],
    ["Duración", formatTime(track.duration)],
    ["Formato", track.format.toUpperCase()],
    ["Tamaño", formatBytes(track.size)],
    ["Ubicación", `${track.folder} / ${track.fileName}`],
    ["Añadida", formatAddedDate(track.addedAt)],
    ["Reproducciones", String(track.playCount)],
  ];

  return (
    <Sheet open={open} onOpenChange={setOpen} title="Información">
      <dl className="divide-y divide-border pb-4">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-start justify-between gap-4 py-3">
            <dt className="text-xs uppercase tracking-[0.14em] text-muted">{label}</dt>
            <dd className="max-w-[60%] text-right text-sm text-fg">{value}</dd>
          </div>
        ))}
      </dl>
    </Sheet>
  );
}

function PlaylistPicker() {
  const id = useLibraryStore((s) => s.playlistPickerFor);
  const setId = useLibraryStore((s) => s.setPlaylistPickerFor);
  const playlists = useLibraryStore((s) => s.playlists);
  const addToPlaylist = useLibraryStore((s) => s.addToPlaylist);
  const createPlaylist = useLibraryStore((s) => s.createPlaylist);
  const [name, setName] = useState("");
  const userLists = playlists.filter((p) => !p.smart);

  return (
    <Sheet open={Boolean(id)} onOpenChange={(open) => !open && setId(null)} title="Añadir a playlist">
      <form
        className="mb-4 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!id || !name.trim()) return;
          void createPlaylist(name.trim()).then((playlistId) => addToPlaylist(playlistId, id));
          setName("");
          setId(null);
        }}
      >
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nueva playlist"
          className="h-11 flex-1 rounded-full bg-elevated px-4 text-sm text-fg outline-none"
        />
        <Button type="submit" variant="subtle">
          Crear
        </Button>
      </form>
      {userLists.length === 0 ? (
        <p className="pb-6 text-sm text-muted">Todavía no tienes playlists. Crea una arriba.</p>
      ) : (
        <ul className="pb-6">
          {userLists.map((playlist) => (
            <li key={playlist.id}>
              <button
                type="button"
                className="flex h-12 w-full items-center justify-between text-left text-sm text-fg"
                onClick={() => {
                  if (id) void addToPlaylist(playlist.id, id);
                  setId(null);
                }}
              >
                <span>{playlist.name}</span>
                <span className="text-xs text-muted">{playlist.trackIds.length}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}
