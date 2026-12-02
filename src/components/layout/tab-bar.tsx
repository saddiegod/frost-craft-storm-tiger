import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Library, ListMusic, Search, Film } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { to: "/", label: "Inicio", icon: Home, match: (p: string) => p === "/" },
  { to: "/library", label: "Biblioteca", icon: Library, match: (p: string) => p.startsWith("/library") || p.startsWith("/album") || p.startsWith("/artist") },
  { to: "/playlists", label: "Playlists", icon: ListMusic, match: (p: string) => p.startsWith("/playlists") },
  { to: "/search", label: "Buscar", icon: Search, match: (p: string) => p.startsWith("/search") },
  { to: "/videos", label: "Videos", icon: Film, match: (p: string) => p.startsWith("/videos") },
] as const;

export function TabBar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav className="shine-nav">
      <ul className="shine-nav-list">
        {TABS.map((tab) => {
          const active = tab.match(pathname);
          const Icon = tab.icon;
          return (
            <li key={tab.to}>
              <Link
                to={tab.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-[4.5rem] flex-col items-center justify-center gap-1 text-xs tracking-wide",
                  active ? "text-accent" : "text-faint",
                )}
              >
                <Icon className="size-[1.35rem]" strokeWidth={active ? 2.1 : 1.7} />
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
