import { useEffect, type ReactNode } from "react";
import { Outlet } from "@tanstack/react-router";
import { TabBar } from "@/components/layout/tab-bar";
import { MiniPlayer } from "@/components/player/mini-player";
import { FullPlayer } from "@/components/player/full-player";
import { QueueSheet } from "@/components/player/queue-sheet";
import { PlayerOverlays } from "@/components/player/overlays";
import { ContextSheet } from "@/components/context-sheet";
import { useLibraryStore } from "@/lib/store/library-store";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children?: ReactNode }) {
  const hydrate = useLibraryStore((s) => s.hydrate);
  const hydrated = useLibraryStore((s) => s.hydrated);
  const currentId = useLibraryStore((s) => s.currentId);
  const toast = useLibraryStore((s) => s.toast);
  const clearToast = useLibraryStore((s) => s.clearToast);
  const importing = useLibraryStore((s) => s.importing);
  const importProgress = useLibraryStore((s) => s.importProgress);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(clearToast, 2600);
    return () => window.clearTimeout(t);
  }, [toast, clearToast]);

  return (
    <div className="shine-frame">
      <div className="shine-phone">
        {!hydrated ? (
          <Splash />
        ) : (
          <>
            <div
              className={cn(
                "absolute inset-x-0 top-0 bottom-[4.5rem] overflow-y-auto hide-scroll",
                currentId && "bottom-[calc(8.25rem+env(safe-area-inset-bottom))]",
              )}
            >
              {children ?? <Outlet />}
            </div>
            <MiniPlayer />
            <TabBar />
            <FullPlayer />
            <QueueSheet />
            <PlayerOverlays />
            <ContextSheet />
            {toast ? (
              <div className="pointer-events-none absolute inset-x-0 top-8 z-[60] flex justify-center px-6">
                <p className="rounded-full bg-elevated px-4 py-2 text-xs text-fg shadow-[0_0_0_1px_rgb(243_241_236/0.12)]">
                  {toast}
                </p>
              </div>
            ) : null}
            {importing ? (
              <div className="absolute inset-x-0 top-0 z-40 h-0.5 bg-fg/10">
                <div
                  className="h-full bg-accent transition-[width] duration-200"
                  style={{
                    width: `${importProgress.total ? (importProgress.done / importProgress.total) * 100 : 10}%`,
                  }}
                />
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

function Splash() {
  return (
    <div className="grid size-full place-items-center">
      <div className="stagger-in text-center">
        <p className="text-[11px] uppercase tracking-[0.28em] text-muted">Reproductor local</p>
        <h1 className="mt-2 font-display text-5xl text-fg">SHINE 1</h1>
      </div>
    </div>
  );
}
