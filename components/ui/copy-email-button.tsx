"use client";

import { Check, Copy, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils/cn";

type CopyEmailButtonProps = {
  email: string;
  tone?: "light" | "dark";
  className?: string;
  showEmail?: boolean;
};

export function CopyEmailButton({
  email,
  tone = "light",
  className,
  showEmail = true,
}: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  async function copyEmail() {
    const copyWithSelection = () => {
      const textarea = document.createElement("textarea");
      textarea.value = email;
      textarea.setAttribute("readonly", "");
      textarea.setAttribute("aria-hidden", "true");
      textarea.style.position = "fixed";
      textarea.style.top = "0";
      textarea.style.left = "-9999px";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      textarea.setSelectionRange(0, email.length);
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      document.body.removeChild(textarea);
      return ok;
    };

    try {
      let copiedOk = false;

      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(email);
          copiedOk = true;
        } catch {
          copiedOk = false;
        }
      }

      if (!copiedOk) {
        copiedOk = copyWithSelection();
      }

      setCopied(copiedOk);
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
        "group inline-flex max-w-full min-w-0 flex-wrap items-center gap-x-2 gap-y-1 rounded-full border px-3.5 py-2 text-xs font-medium transition-[border-color,background-color,transform,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2 active:scale-[0.98] sm:text-sm",
        tone === "light"
          ? "border-neutral-300 bg-white text-brand-black hover:border-brand-gold focus-visible:ring-offset-white"
          : "border-white/20 bg-white/5 text-white hover:border-brand-gold-light hover:bg-white/10 focus-visible:ring-offset-brand-black",
        className,
      )}
    >
      <span className="inline-flex min-w-0 items-center gap-2">
        <Mail
          className={cn(
            "h-4 w-4 shrink-0",
            tone === "light"
              ? "text-brand-gold-dark"
              : "text-brand-gold-light",
          )}
          aria-hidden="true"
        />
        {showEmail ? (
          <span className="min-w-0 break-all text-left leading-snug">
            {email}
          </span>
        ) : null}
      </span>
      <span
        className={cn(
          "inline-flex shrink-0 items-center gap-1 text-[11px] font-bold",
          showEmail && "ml-0.5",
          tone === "light" ? "text-brand-gold-dark" : "text-brand-gold-light",
        )}
        aria-live="polite"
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
      <span className="sr-only">
        {copied ? "Email address copied to clipboard" : ""}
      </span>
    </button>
  );
}
