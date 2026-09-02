import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "ghost" | "subtle" | "icon" | "danger";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  static?: boolean;
};

const variants: Record<Variant, string> = {
  primary:
    "bg-accent text-accent-fg h-11 px-5 rounded-full font-medium text-sm shadow-[0_0_0_1px_rgb(243_241_236/0.08)]",
  ghost: "bg-transparent text-fg h-11 px-4 rounded-full font-medium text-sm",
  subtle:
    "bg-elevated text-fg h-11 px-4 rounded-full font-medium text-sm shadow-[0_0_0_1px_rgb(243_241_236/0.08)]",
  icon: "size-11 grid place-items-center rounded-full text-fg",
  danger: "bg-heart/15 text-heart h-11 px-5 rounded-full font-medium text-sm",
};

export function Button({
  className,
  variant = "primary",
  static: isStatic,
  type = "button",
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 disabled:opacity-40 transition-transform duration-150 ease-out",
        !isStatic && "active:not-disabled:scale-[0.96]",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
