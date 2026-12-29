import type { TextareaHTMLAttributes } from "react";

import { cn } from "@/lib/utils/cn";

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-24 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-brand-black shadow-xs transition-[border-color,box-shadow] duration-200 placeholder:text-neutral-600 focus:border-brand-gold-dark focus:outline-none focus:ring-2 focus:ring-brand-gold/35 aria-[invalid=true]:border-red-600 aria-[invalid=true]:ring-red-600/20 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
