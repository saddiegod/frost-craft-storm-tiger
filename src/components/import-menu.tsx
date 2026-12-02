import { useRef, useState } from "react";
import { Film, Music2, Plus, X } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useLibraryStore } from "@/lib/store/library-store";
import { useVideoSession } from "@/lib/store/video-session";

export function ImportMenu() {
  const [open, setOpen] = useState(false);
  const [tracks, setTracks] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const importing = useLibraryStore((state) => state.importing);
  const video = useVideoSession((state) => state.imported);
  const navigate = useNavigate();
  return <>
    <button className="shine-add grid size-11 place-items-center rounded-full bg-accent text-accent-fg" aria-label="Importar archivos"
      onClick={() => setOpen(true)}><Plus size={22} /></button>
    <input ref={input} type="file" accept="audio/*,.mp3,.m4a,.aac,.flac,.wav,.ogg,.opus,.aiff,.aif" multiple hidden onChange={async (event) => {
      const files = Array.from(event.currentTarget.files ?? []);
      event.currentTarget.value = "";
      if (files.length) setTracks(await useLibraryStore.getState().importFiles(files));
    }} />
    <Sheet open={open} onOpenChange={setOpen} title="Importar archivos">
      <div className="grid gap-3 pb-4">
        <Button variant="subtle" disabled={importing} onClick={() => { input.current?.click(); setOpen(false); }}><Music2 size={18} /> Importar audio</Button>
        <Button variant="subtle" onClick={() => { useVideoSession.getState().importFile?.(); setOpen(false); }}><Film size={18} /> Importar video</Button>
      </div>
    </Sheet>
    {(tracks.length > 0 || video) && <aside className="shine-import-result rounded-xl border border-white/10 bg-elevated p-3" aria-label="Archivo importado">
      <div className="flex items-center justify-between">
        <span className="text-sm">{video ? "Video importado" : tracks.length === 1 ? "Canción importada" : tracks.length + " canciones importadas"}</span>
        <button aria-label="Cerrar aviso" className="grid size-10 place-items-center" onClick={() => { setTracks([]); useVideoSession.setState({ imported: null }); }}><X size={18} /></button>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => {
          if (video) {
            void navigate({ to: "/videos" });
            void useVideoSession.getState().open?.(video, true);
          } else if (tracks[0]) void useLibraryStore.getState().playTrack(tracks[0], tracks);
          setTracks([]);
          useVideoSession.setState({ imported: null });
        }}>Reproducir ahora</Button>
        {!video && tracks[0] && <Button variant="subtle" onClick={() => {
          useLibraryStore.getState().setPlaylistPickerFor(tracks[0]!);
          setTracks([]);
        }}>Añadir a playlist</Button>}
      </div>
    </aside>}
  </>;
}
