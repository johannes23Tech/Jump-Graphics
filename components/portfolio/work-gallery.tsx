"use client";

import { ArrowRight, Eye, Tag, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { buttonClasses } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { Skeleton } from "@/components/ui/skeleton";
import {
  categoryTintClasses,
  PORTFOLIO_TAGS,
  portfolioFilters,
  type PortfolioFilter,
  type PortfolioItem,
  type PortfolioTag,
} from "@/config/portfolio";
import { cn } from "@/lib/utils/cn";

type WorkGalleryProps = {
  items: PortfolioItem[];
};

export function WorkGallery({ items }: WorkGalleryProps) {
  if (items.length === 0) {
    return <WorkGalleryEmpty />;
  }

  return <WorkGalleryCatalog items={items} />;
}

function WorkGalleryEmpty() {
  return (
    <section
      id="work"
      className="border-y border-neutral-200/70 bg-white py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold-dark">
            Selected Work
          </p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-brand-black sm:text-4xl">
            A look at the style and range.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-neutral-700 sm:text-lg">
            Selected design work across event flyers, church graphics and brand
            identity. New pieces will be published here as they are added.
          </p>
        </Reveal>

        <Reveal delay={100}>
          <div className="mt-10 overflow-hidden rounded-2xl border border-neutral-200 bg-brand-surface shadow-sm">
            <div className="grid items-center gap-6 p-7 sm:grid-cols-[auto_1fr] sm:p-10">
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-neutral-200 bg-white p-3 shadow-sm">
                <Image
                  src="/brand/logo.png"
                  alt=""
                  width={512}
                  height={512}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold-dark">
                  Portfolio coming soon
                </p>
                <h3 className="mt-2 text-2xl font-black tracking-tight text-brand-black">
                  Fresh work is on its way.
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-600">
                  We are preparing our latest design projects for this space. In
                  the meantime, explore our services and rate card to see how
                  we can help with your next project.
                </p>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <Link href="/services" className={buttonClasses("gold", "md")}>
                    Explore services
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link href="/rate-card" className={buttonClasses("outline", "md")}>
                    View rate card
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function WorkGalleryCatalog({ items }: WorkGalleryProps) {
  const [filter, setFilter] = useState<PortfolioFilter>("All");
  const [tag, setTag] = useState<PortfolioTag | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const tagCounts = useMemo(() => {
    const counts = new Map<PortfolioTag, number>();
    for (const option of PORTFOLIO_TAGS) {
      counts.set(
        option,
        items.filter((item) => item.tags.includes(option)).length,
      );
    }
    return counts;
  }, [items]);

  const filteredItems = useMemo(
    () =>
      items.filter((item) => {
        const matchesCategory =
          filter === "All" || item.category === filter;
        const matchesTag = tag === null || item.tags.includes(tag);
        return matchesCategory && matchesTag;
      }),
    [filter, items, tag],
  );

  const selectedItem = items.find((item) => item.id === selectedId) ?? null;
  const hasActiveFilters = filter !== "All" || tag !== null;

  const clearFilters = useCallback(() => {
    setFilter("All");
    setTag(null);
  }, []);

  const closePreview = useCallback(() => setSelectedId(null), []);

  const countLabel =
    filteredItems.length === items.length
      ? `${items.length} ${items.length === 1 ? "project" : "projects"}`
      : `Showing ${filteredItems.length} of ${items.length} ${
          items.length === 1 ? "project" : "projects"
        }`;

  return (
    <section
      id="work"
      className="border-y border-neutral-200/70 bg-white py-20 sm:py-24 lg:py-28"
    >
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
              Selected design work across event flyers, church graphics and
              brand identity.
            </p>
          </Reveal>
        </div>

        <div className="mt-10 rounded-2xl border border-neutral-200 bg-brand-surface/70 p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="group"
              aria-label="Filter work by category"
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
                      "min-h-10 rounded-full border px-4 text-sm font-semibold transition-[background-color,color,border-color,transform,box-shadow] duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2",
                      active
                        ? "border-brand-black bg-brand-black text-white shadow-sm"
                        : "border-neutral-300 bg-white text-neutral-700 hover:border-brand-gold hover:text-brand-black",
                    )}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <p
                aria-live="polite"
                className="inline-flex items-center gap-2 text-sm font-medium text-neutral-700"
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-brand-gold"
                />
                {countLabel}
              </p>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="min-h-10 rounded-lg px-2 text-sm font-semibold text-brand-black underline decoration-brand-gold underline-offset-4 transition-colors hover:text-brand-gold-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2"
                >
                  Clear filters
                </button>
              ) : null}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-neutral-200/80 pt-4">
            <span className="mr-1 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-500">
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              Tags
            </span>
            {PORTFOLIO_TAGS.map((option) => {
              const active = tag === option;
              const count = tagCounts.get(option) ?? 0;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setTag(active ? null : option)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-[background-color,color,border-color,transform] duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2",
                    active
                      ? "border-brand-gold bg-brand-gold/20 text-brand-black"
                      : "border-neutral-200 bg-white/80 text-neutral-600 hover:border-brand-gold hover:text-brand-black",
                  )}
                >
                  {option}
                  <span
                    className={cn(
                      "text-[10px] font-bold tabular-nums",
                      active ? "text-brand-gold-dark" : "text-neutral-500",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-neutral-300 bg-brand-surface/60 px-6 py-12 text-center">
            <p className="text-lg font-bold text-brand-black">
              No pieces match those filters.
            </p>
            <p className="mt-2 text-sm text-neutral-600">
              Try another category or clear the tag filter to see all work.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className={buttonClasses("gold", "md", "mt-5")}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item, index) => (
              <Reveal
                key={item.id}
                delay={Math.min(index % 3, 2) * 80}
                className="h-full"
              >
                <WorkCard item={item} onPreview={setSelectedId} />
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {selectedItem ? (
        <WorkPreview item={selectedItem} onClose={closePreview} />
      ) : null}
    </section>
  );
}

function WorkCard({
  item,
  onPreview,
}: {
  item: PortfolioItem;
  onPreview: (id: string) => void;
}) {
  return (
    <article className="card-lift group flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => onPreview(item.id)}
        aria-haspopup="dialog"
        aria-label={`Preview ${item.title}`}
        className="flex flex-1 flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-gold-dark"
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-brand-muted p-3 sm:p-3.5">
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl border border-neutral-200/80 bg-white p-2 shadow-sm">
            <PortfolioCardImage item={item} />
          </div>
          <span
            className={cn(
              "absolute left-5 top-5 z-20 inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide shadow-sm ring-1 ring-inset backdrop-blur",
              categoryTintClasses[item.category],
            )}
          >
            {item.category}
          </span>
        </div>
        <div className="flex flex-1 flex-col p-5 pb-4">
          <h3 className="break-words text-lg font-bold leading-snug text-brand-black">
            {item.title}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
            {item.summary}
          </p>
          {item.tags.length > 0 ? (
            <ul
              className="mt-3 flex flex-wrap gap-1.5"
              aria-label={`Tags for ${item.title}`}
            >
              {item.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full bg-brand-surface px-2.5 py-0.5 text-[11px] font-semibold text-neutral-600 ring-1 ring-inset ring-neutral-200"
                >
                  {tag}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </button>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 px-5 py-3.5">
        <button
          type="button"
          onClick={() => onPreview(item.id)}
          aria-haspopup="dialog"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-neutral-700 transition-colors hover:bg-brand-surface hover:text-brand-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2"
        >
          <Eye className="h-4 w-4 text-brand-gold-dark" aria-hidden="true" />
          Preview
        </button>
        <Link
          href="/services"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-bold text-brand-black transition-colors hover:text-brand-gold-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold-dark focus-visible:ring-offset-2"
        >
          Order this style
          <ArrowRight
            className="h-4 w-4 text-brand-gold-dark"
            aria-hidden="true"
          />
        </Link>
      </div>
    </article>
  );
}

function PortfolioCardImage({ item }: { item: PortfolioItem }) {
  const [loaded, setLoaded] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    // Images restored from cache can finish before hydration attaches onLoad.
    if (imageRef.current?.complete) {
      setLoaded(true);
    }
  }, []);

  return (
    <>
      {!loaded ? <Skeleton className="absolute inset-0 rounded-lg" /> : null}
      <Image
        ref={imageRef}
        src={item.image}
        alt={item.alt}
        width={item.width}
        height={item.height}
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={cn(
          "relative z-10 h-full w-full object-contain transition-[opacity,transform] duration-700 ease-out group-hover:scale-[1.02]",
          loaded ? "opacity-100" : "opacity-0",
        )}
      />
    </>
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
  const summaryId = `work-preview-summary-${item.id}`;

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
        aria-describedby={summaryId}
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
            sizes="(max-width: 640px) 100vw, 60vw"
            className="max-h-[46vh] w-auto max-w-full rounded-lg object-contain shadow-lg sm:max-h-[78vh]"
          />
        </div>

        <div className="flex w-full shrink-0 flex-col justify-between gap-4 overflow-y-auto p-6 sm:w-80">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
                  categoryTintClasses[item.category],
                )}
              >
                {item.category}
              </span>
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex rounded-full bg-brand-surface px-2.5 py-0.5 text-[11px] font-semibold text-neutral-600 ring-1 ring-inset ring-neutral-200"
                >
                  {tag}
                </span>
              ))}
            </div>
            <h3
              id={titleId}
              className="mt-3 text-2xl font-black tracking-tight text-brand-black"
            >
              {item.title}
            </h3>
            <p
              id={summaryId}
              className="mt-2 text-sm leading-relaxed text-neutral-600"
            >
              {item.summary}
            </p>
            <p className="mt-4 rounded-lg border border-neutral-200 bg-brand-surface px-3 py-2.5 text-xs leading-relaxed text-neutral-600">
              Like this style? Start an order and tell us how you want to adapt
              it for your project.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <Link
              href="/services"
              onClick={onClose}
              className={buttonClasses("gold", "md", "w-full")}
            >
              Order this style
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              className={buttonClasses("outline", "md", "w-full")}
            >
              Close preview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
