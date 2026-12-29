import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils/cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "gold"
  | "lime"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

const baseClasses =
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium tracking-wide transition-[background-color,color,border-color,transform,box-shadow] duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-brand-black text-white hover:bg-brand-ink",
  secondary:
    "border border-brand-black bg-white text-brand-black hover:bg-brand-muted",
  outline:
    "border border-brand-black bg-transparent text-brand-black hover:bg-brand-black hover:text-white",
  ghost: "bg-transparent text-brand-black hover:bg-brand-muted",
  gold: "bg-brand-gold font-bold text-brand-black shadow-sm hover:bg-brand-gold-light hover:shadow-md",
  lime: "bg-[#8CE043] font-bold text-[#111827] shadow-sm hover:bg-[#7BCE36] hover:shadow-md",
  danger: "bg-red-700 text-white hover:bg-red-800",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-10 px-4 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-base",
};

export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
): string {
  return cn(baseClasses, variantClasses[variant], sizeClasses[size], className);
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonProps) {
  return (
    <button className={cn(buttonClasses(variant, size), className)} {...props} />
  );
}
