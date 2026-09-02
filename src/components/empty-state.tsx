import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  body: string;
  action?: ReactNode;
  compact?: boolean;
};

export function EmptyState({ title, body, action, compact }: Props) {
  return (
    <div className={cn("flex flex-col items-start", compact ? "py-10" : "py-16")}>
      <h2 className="font-display text-[1.75rem] leading-tight text-fg">{title}</h2>
      <p className="mt-2 max-w-[16rem] text-sm leading-relaxed text-muted">{body}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
