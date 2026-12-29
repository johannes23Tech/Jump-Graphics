"use client";

import { Check, Copy, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils/cn";

type CopyEmailButtonProps = {
  email: string;
  tone?: "light" | "dark";
  className?: string;
};

export function CopyEmailButton({
  email,
  tone = "light",
  className,
}: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  async function copyEmail() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = email;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }

      setCopied(true);
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      timeoutRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copyEmail}
      title="Copy email address"
      aria-label={`Copy email address ${email}`}
      className={cn(
        "group inline-flex max-w-full items-center gap-2 rounded-lg border px-3.5 py-2.5 text-sm font-medium transition-[border-color,background-color,transform] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2 active:scale-[0.98]",
        tone === "light"
          ? "border-neutral-300 bg-white text-brand-black hover:border-brand-gold focus-visible:ring-offset-white"
          : "border-white/20 bg-white/5 text-white hover:border-brand-gold-light focus-visible:ring-offset-brand-black",
        className,
      )}
    >
      <Mail
        className={cn(
          "h-4 w-4 shrink-0",
          tone === "light" ? "text-brand-gold-dark" : "text-brand-gold-light",
        )}
        aria-hidden="true"
      />
      <span className="truncate">{email}</span>
      <span
        className={cn(
          "ml-1 inline-flex shrink-0 items-center gap-1 text-xs font-bold",
          tone === "light" ? "text-brand-gold-dark" : "text-brand-gold-light",
        )}
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            Copied!
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            Copy
          </>
        )}
      </span>
      <span className="sr-only" aria-live="polite">
        {copied ? "Email address copied to clipboard" : ""}
      </span>
    </button>
  );
}
