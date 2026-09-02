import { Drawer } from "vaul";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
  nested?: boolean;
};

export function Sheet({ open, onOpenChange, title, children, nested }: SheetProps) {
  const Root = nested ? Drawer.NestedRoot : Drawer.Root;
  return (
    <Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/60 z-50" />
        <Drawer.Content
          className={cn(
            "fixed bottom-0 left-0 right-0 z-50 mx-auto flex max-h-[88dvh] flex-col rounded-t-xl bg-surface outline-none",
            "md:max-w-[390px]",
          )}
        >
          <div className="mx-auto mt-3 mb-2 h-1 w-10 rounded-full bg-fg/15" />
          <Drawer.Title className="px-5 pb-3 font-display text-xl text-fg">{title}</Drawer.Title>
          <div className="overflow-y-auto px-5 pb-[max(24px,env(safe-area-inset-bottom))]">{children}</div>
        </Drawer.Content>
      </Drawer.Portal>
    </Root>
  );
}
