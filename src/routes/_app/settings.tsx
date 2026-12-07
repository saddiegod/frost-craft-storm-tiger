import { RadioToggle } from "@/components/player/radio-toggle";
import { playbackDiagnostics } from "@/lib/store/diagnostics";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { ImportMusic } from "@/components/import-music";
import { Button } from "@/components/ui/button";
import { useLibraryStore } from "@/lib/store/library-store";
import { EQ_PRESETS, type EqPresetId } from "@/lib/music/types";
import { supportsEqualizer } from "@/lib/music/audio-engine";
import { formatBytes, cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const tracks = useLibraryStore((s) => s.tracks);
  const settings = useLibraryStore((s) => s.settings);
  const setCrossfade = useLibraryStore((s) => s.setCrossfade);
  const setEq = useLibraryStore((s) => s.setEq);
  const setShowEq = useLibraryStore((s) => s.setShowEq);
  const [diagnostics, setDiagnostics] = useState("");
  const bytes = tracks.reduce((sum, t) => sum + t.size, 0);

  return (
    <div className="pb-10">
      <PageHeader kicker="SHINE" title="Ajustes" />
      <div className="px-5 space-y-8">
        <RadioToggle />
        <section>
          <h2 className="mb-2 text-sm font-semibold">Diagnóstico · SHINE 2.0.0</h2>
          <Button variant="subtle" onClick={async () => {
            const report = playbackDiagnostics(useLibraryStore.getState().playbackStatus);
            setDiagnostics(report);
            try { await navigator.clipboard.writeText(report); } catch { /* Select and copy manually. */ }
          }}>Copiar diagnóstico</Button>
          {diagnostics && <textarea aria-label="Diagnóstico local" readOnly value={diagnostics}
            className="mt-2 min-h-28 w-full rounded-xl bg-elevated p-3 text-xs text-fg" />}
        </section>
        <section>
          <h2 className="mb-3 text-[11px] uppercase tracking-[0.16em] text-muted">Biblioteca</h2>
          <p className="text-sm text-fg">
            {tracks.length} canciones · {formatBytes(bytes)} en este dispositivo
          </p>
          <p className="mt-2 text-sm text-muted">
            La música se guarda en el almacenamiento local del navegador. No hay cuentas ni servidor de streaming.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <ImportMusic variant="subtle" />
          </div>
        </section>

        {supportsEqualizer() ? <section>
          <h2 className="mb-3 text-[11px] uppercase tracking-[0.16em] text-muted">Audio</h2>
          <p className="mb-3 text-sm text-muted">Preset de ecualizador. El procesamiento usa Web Audio en este dispositivo.</p>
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
          <label className="mt-4 flex items-center justify-between gap-3 text-sm">
            Transición entre canciones
            <select className="shine-chip bg-elevated" value={settings.crossfade ?? 0}
              onChange={(event) => setCrossfade(Number(event.target.value))}>
              <option value={0}>Desactivada</option>
              <option value={3}>3 segundos</option>
              <option value={6}>6 segundos</option>
            </select>
          </label>
          <Button variant="ghost" className="mt-2 px-0" onClick={() => setShowEq(true)}>
            Abrir ecualizador
          </Button>
        </section> : null}

        <section>
          <h2 className="mb-3 text-[11px] uppercase tracking-[0.16em] text-muted">Reproducción en segundo plano</h2>
          <p className="text-sm leading-relaxed text-muted">Safari puede limitar la reproducción y el avance automático con la pantalla bloqueada.</p>
        </section>

        <section>
          <h2 className="mb-3 text-[11px] uppercase tracking-[0.16em] text-muted">Compartir desde otras apps</h2>
          <p className="text-sm leading-relaxed text-muted">Usa Añadir música para seleccionar archivos guardados en el iPhone.</p>
        </section>

        <section>
          <h2 className="mb-3 text-[11px] uppercase tracking-[0.16em] text-muted">Formatos</h2>
          <p className="text-sm leading-relaxed text-muted">
            Compatibles cuando el navegador lo permite: MP3, M4A, AAC, WAV, FLAC. OGG/Opus no se reproducen en Safari
            iOS. El archivo se importa igual y se podrá escuchar en otro navegador.
          </p>
        </section>

      </div>
    </div>
  );
}
