import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

type Props = {
  kicker?: string;
  title: string;
  action?: ReactNode;
  back?: string;
};

export function PageHeader({ kicker, title, action, back }: Props) {
  return (
    <header className="px-5 pt-[calc(12px+env(safe-area-inset-top))] pb-4">
      {back ? (
        <Link to={back} className="mb-3 inline-flex h-10 items-center gap-1 text-sm text-muted">
          <ChevronLeft className="size-4" />
          Volver
        </Link>
      ) : null}
      {kicker ? <p className="text-[11px] uppercase tracking-[0.2em] text-muted">{kicker}</p> : null}
      <div className="mt-1 flex items-end justify-between gap-3">
        <h1 className="font-display text-[2rem] leading-[1.1] text-fg">{title}</h1>
        {action}
      </div>
    </header>
  );
}
