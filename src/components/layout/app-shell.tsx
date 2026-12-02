import { VideoLibrary } from "@/components/player/video-library";
import { useVideoSession } from "@/lib/store/video-session";
import { ImportMenu } from "@/components/import-menu";
import { StorageHint } from "@/components/storage-hint";
import { useEffect, type ReactNode } from "react";
import { Outlet, useRouterState } from "@tanstack/react-router";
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
  const videoPage = useRouterState({ select: (state) => state.location.pathname === "/videos" });
  const video = useVideoSession((state) => state.selected);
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
    <div className="shine-frame" onContextMenu={(event) => {
      if (event.target instanceof Element && event.target.closest("a[href^='#'], button, summary, [role=slider]")) event.preventDefault();
    }}>
      <div className="shine-phone">
        {!hydrated ? (
          <Splash />
        ) : (
          <>
            <div
              className={cn(
                "shine-content absolute inset-x-0 top-0 bottom-[5rem] overflow-y-auto hide-scroll",
                (currentId || video) && "shine-has-player",
                video && "shine-has-video",
              )}
            >
              <div hidden={!videoPage}><VideoLibrary /></div>
              {children ?? <Outlet />}
              <StorageHint />
              <footer className="px-5 pt-5 pb-14 text-center text-xs text-muted">Hecho por Diego Domínguez</footer>
            </div>
            <MiniPlayer />
            <TabBar />
            <ImportMenu />
            {!video && <FullPlayer />}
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
    <div className="shine-skeleton mx-auto max-w-3xl p-6" role="status" aria-label="Cargando biblioteca">
      <div className="stagger-in">
        <p className="text-[11px] uppercase tracking-[0.28em] text-muted">Reproductor local</p>
        <h1 className="mt-2 font-display text-5xl text-fg">SHINE</h1>
        <div className="mt-7 h-36 animate-pulse rounded-3xl bg-elevated" />
        <div className="mt-5 h-14 animate-pulse rounded-2xl bg-elevated" />
      </div>
    </div>
  );
}
