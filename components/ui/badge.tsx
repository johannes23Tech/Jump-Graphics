import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils/cn";

export type BadgeVariant =
  | "default"
  | "gold"
  | "success"
  | "warning"
  | "danger"
  | "neutral";

const variantClasses: Record<BadgeVariant, string> = {
  default: "bg-brand-black text-white",
  gold: "bg-brand-gold text-brand-black",
  success: "bg-green-100 text-green-800",
  warning: "bg-amber-100 text-amber-800",
  danger: "bg-red-100 text-red-800",
  neutral: "bg-neutral-100 text-neutral-800",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  variant = "default",
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
