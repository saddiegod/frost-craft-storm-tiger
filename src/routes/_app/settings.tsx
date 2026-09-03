import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { ImportMusic } from "@/components/import-music";
import { Button } from "@/components/ui/button";
import { useLibraryStore } from "@/lib/store/library-store";
import { EQ_PRESETS, type EqPresetId } from "@/lib/music/types";
import { BACKGROUND_AUDIO_NOTES, SHARE_INTAKE_NOTES } from "@/lib/music/future";
import { formatBytes, cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const tracks = useLibraryStore((s) => s.tracks);
  const settings = useLibraryStore((s) => s.settings);
  const setEq = useLibraryStore((s) => s.setEq);
  const setShowEq = useLibraryStore((s) => s.setShowEq);
  const loadDemos = useLibraryStore((s) => s.loadDemos);
  const bytes = tracks.reduce((sum, t) => sum + t.size, 0);

  return (
    <div className="pb-10">
      <PageHeader kicker="SHINE 1" title="Ajustes" />
      <div className="px-5 space-y-8">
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
            <Button variant="ghost" onClick={() => void loadDemos()}>
              Piezas de demostración
            </Button>
          </div>
        </section>

        <section>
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
          <Button variant="ghost" className="mt-2 px-0" onClick={() => setShowEq(true)}>
            Abrir ecualizador
          </Button>
        </section>

        <section>
          <h2 className="mb-3 text-[11px] uppercase tracking-[0.16em] text-muted">Reproducción en segundo plano</h2>
          <p className="text-sm leading-relaxed text-muted">{BACKGROUND_AUDIO_NOTES.web}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{BACKGROUND_AUDIO_NOTES.native}</p>
        </section>

        <section>
          <h2 className="mb-3 text-[11px] uppercase tracking-[0.16em] text-muted">Compartir desde otras apps</h2>
          <p className="text-sm leading-relaxed text-muted">{SHARE_INTAKE_NOTES.web}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{SHARE_INTAKE_NOTES.native}</p>
        </section>

        <section>
          <h2 className="mb-3 text-[11px] uppercase tracking-[0.16em] text-muted">Formatos</h2>
          <p className="text-sm leading-relaxed text-muted">
            Compatibles cuando el navegador lo permite: MP3, M4A, AAC, WAV, FLAC. OGG/Opus no se reproducen en Safari
            iOS. El archivo se importa igual y se podrá escuchar en otro navegador.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-[11px] uppercase tracking-[0.16em] text-muted">Acento</h2>
          <p className="text-sm text-muted">
            El acento actual es moonlight. En una siguiente versión podrás cambiar la paleta sin reconstruir la app:
            el color vive en tokens CSS (`--color-accent`).
          </p>
        </section>
      </div>
    </div>
  );
}
