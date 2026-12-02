import { useEffect, useState } from "react";

export function StorageHint() {
  const installed = matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  const [persistent, setPersistent] = useState<boolean>();
  useEffect(() => {
    const inspect = () => void navigator.storage?.persisted?.().then(setPersistent).catch(() => setPersistent(false));
    inspect();
    const request = () => {
      if (navigator.storage?.persist) void navigator.storage.persist().then(setPersistent).catch(() => setPersistent(false));
      else setPersistent(false);
    };
    window.addEventListener("pointerup", request, { once: true });
    return () => window.removeEventListener("pointerup", request);
  }, []);
  if (installed && persistent !== false) return null;
  return <p className="mx-5 mt-4 rounded-xl border border-white/10 px-3 py-2 text-xs text-muted">
    {installed ? "El navegador no ha concedido almacenamiento persistente. Conserva los archivos originales." :
      "Puedes usar «Añadir a pantalla de inicio» para abrir SHINE como app. Conserva los archivos originales."}
  </p>;
}
