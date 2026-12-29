"use client";

import { ArrowRight, Check } from "lucide-react";
import { useState, type FormEvent } from "react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 max-w-sm">
      <label
        htmlFor="footer-newsletter-email"
        className="block text-xs font-bold uppercase tracking-[0.16em] text-brand-gold-light"
      >
        Yes to creative inspo in your inbox.
      </label>
      {submitted ? (
        <p
          role="status"
          className="mt-3 flex items-start gap-2 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-xs leading-relaxed text-neutral-200"
        >
          <Check
            className="mt-0.5 h-4 w-4 shrink-0 text-[#8CE043]"
            aria-hidden="true"
          />
          <span>
            Thanks! We&apos;ll send creative inspiration to{" "}
            <span className="font-semibold text-white">{email}</span>.
          </span>
        </p>
      ) : (
        <div className="mt-2.5 flex items-center gap-2">
          <input
            id="footer-newsletter-email"
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@email.com"
            className="h-11 min-w-0 flex-1 rounded-full border border-white/15 bg-white/5 px-4 text-sm text-white outline-none placeholder:text-neutral-400 transition-[border-color,box-shadow] focus:border-brand-gold-light focus:ring-2 focus:ring-brand-gold-light/25"
          />
          <button
            type="submit"
            aria-label="Subscribe to newsletter"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#8CE043] text-[#111827] transition-[background-color,transform] hover:bg-[#7BCE36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8CE043] focus-visible:ring-offset-2 focus-visible:ring-offset-brand-black active:scale-95"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
      <p className="mt-2.5 text-[11px] leading-relaxed text-neutral-400">
        By subscribing you agree to our{" "}
        <a
          href="/policies/privacy"
          className="underline decoration-brand-gold/70 underline-offset-2 transition-colors hover:text-white"
        >
          Privacy Policy
        </a>
        .
      </p>
    </form>
  );
}
