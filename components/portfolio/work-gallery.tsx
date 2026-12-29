"use client";

import { ArrowUpRight, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Reveal } from "@/components/ui/reveal";
import { Skeleton } from "@/components/ui/skeleton";
import {
  portfolioFilters,
  portfolioItems,
  type PortfolioFilter,
  type PortfolioItem,
} from "@/config/portfolio";
import { cn } from "@/lib/utils/cn";

export function WorkGallery() {
  const [filter, setFilter] = useState<PortfolioFilter>("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filteredItems = useMemo(
    () =>
      filter === "All"
        ? portfolioItems
        : portfolioItems.filter((item) => item.category === filter),
    [filter],
  );

  const selectedItem =
    portfolioItems.find((item) => item.id === selectedId) ?? null;

  const closePreview = useCallback(() => setSelectedId(null), []);

  return (
    <section id="work" className="bg-white py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold-dark">
              Selected Work
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-black sm:text-4xl">
              A look at the style and range.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-neutral-700 sm:text-lg">
              Illustrative sample concepts — posters, brand identities and
              social templates created to show what is possible for your
              project.
            </p>
          </Reveal>

          <div
            role="group"
            aria-label="Filter sample work by discipline"
            className="flex flex-wrap gap-2"
          >
            {portfolioFilters.map((option) => {
              const active = filter === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setFilter(option)}
                  aria-pressed={active}
                  className={cn(
                    "min-h-10 rounded-full border px-4 text-sm font-semibold transition-[background-color,color,border-color,transform] duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2",
                    active
                      ? "border-brand-black bg-brand-black text-white"
                      : "border-neutral-300 bg-white text-neutral-700 hover:border-brand-gold hover:text-brand-black",
                  )}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item, index) => (
            <Reveal key={item.id} delay={Math.min(index, 3) * 70} className="h-full">
              <button
                type="button"
                onClick={() => setSelectedId(item.id)}
                aria-haspopup="dialog"
                aria-label={`Preview ${item.title}`}
                className="group card-lift block h-full w-full overflow-hidden rounded-xl border border-neutral-200 bg-white text-left shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-brand-muted">
                  <Skeleton className="absolute inset-0 rounded-none" />
                  <Image
                    src={item.image}
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    unoptimized
                    loading="lazy"
                    className={cn(
                      "relative h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]",
                      item.fit === "contain" ? "object-contain" : "object-cover",
                    )}
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-brand-black shadow-sm">
                    {item.category}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4 p-5">
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-brand-black">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                      {item.summary}
                    </p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-neutral-200 text-brand-black transition-colors group-hover:border-brand-gold group-hover:bg-brand-gold/15"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </button>
            </Reveal>
          ))}
        </div>

        <p className="mt-6 text-xs leading-relaxed text-neutral-600">
          All pieces shown are original illustrative mockups used as sample
          work — not real client projects.
        </p>
      </div>

      {selectedItem ? (
        <WorkPreview item={selectedItem} onClose={closePreview} />
      ) : null}
    </section>
  );
}

function WorkPreview({
  item,
  onClose,
}: {
  item: PortfolioItem;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedRef = useRef<Element | null>(null);

  useEffect(() => {
    previouslyFocusedRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "Tab") {
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], [tabindex]:not([tabindex="-1"])',
        );
        if (!focusable || focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      const previous = previouslyFocusedRef.current;
      if (previous instanceof HTMLElement) {
        previous.focus();
      }
    };
  }, [onClose]);

  const titleId = `work-preview-title-${item.id}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <button
        type="button"
        aria-label="Close preview"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-brand-black/85 backdrop-blur-sm"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:flex-row"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="absolute right-3 top-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-brand-black shadow-md transition-colors hover:bg-brand-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-brand-muted p-4 sm:p-6">
          <Image
            src={item.image}
            alt={item.alt}
            width={item.width}
            height={item.height}
            unoptimized
            className="max-h-[46vh] w-auto max-w-full rounded-lg object-contain shadow-lg sm:max-h-[78vh]"
          />
        </div>

        <div className="flex w-full shrink-0 flex-col justify-between gap-4 overflow-y-auto p-6 sm:w-72">
          <div>
            <span className="inline-flex rounded-full bg-brand-gold/20 px-2.5 py-0.5 text-xs font-semibold text-brand-black ring-1 ring-inset ring-brand-gold/45">
              {item.category}
            </span>
            <h3
              id={titleId}
              className="mt-3 text-2xl font-black tracking-tight text-brand-black"
            >
              {item.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              {item.summary}
            </p>
            <p className="mt-4 text-xs leading-relaxed text-neutral-600">
              Illustrative sample concept. Not a real client project.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 items-center justify-center rounded-lg bg-brand-black px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-ink active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2"
          >
            Close preview
          </button>
        </div>
      </div>
    </div>
  );
}
