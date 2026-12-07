import { Infinity as InfinityIcon } from "lucide-react";
import { useLibraryStore } from "@/lib/store/library-store";

export function RadioToggle() {
  const enabled = useLibraryStore((state) => state.settings.radio !== false);
  const setRadio = useLibraryStore((state) => state.setRadio);
  return <button type="button" aria-pressed={enabled} onClick={() => setRadio(!enabled)}
    className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl bg-elevated px-3 text-left text-sm">
    <span className="flex items-center gap-2"><InfinityIcon size={19} className={enabled ? "text-accent" : "text-muted"} /> SHINE Radio</span>
    <span className={enabled ? "text-accent" : "text-muted"}>{enabled ? "Activada" : "Desactivada"}</span>
  </button>;
}
