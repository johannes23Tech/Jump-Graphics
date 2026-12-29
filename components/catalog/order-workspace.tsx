"use client";

import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { CatalogFaq } from "@/components/catalog/catalog-faq";
import {
  CatalogFilters,
  type DeliveryFilterId,
} from "@/components/catalog/catalog-filters";
import { ServiceCard } from "@/components/catalog/service-card";
import { OrderForm } from "@/components/orders/order-form";
import { brand } from "@/config/brand";
import {
  CATALOG_CATEGORIES,
  CATALOG_SORTS,
  QUICK_TAGS,
  formatCategoryLabel,
  getCategoryLabel,
  getOrderHeroHeading,
  getServiceCategoryId,
  getServiceCategoryLabel,
  getServiceDeliveryTypes,
  sortServices,
  type CatalogCategoryId,
  type CatalogSort,
} from "@/config/catalog";
import type { Service } from "@/lib/services/types";
import { cn } from "@/lib/utils/cn";

type OrderWorkspaceProps = {
  services: Service[];
  variant: "services" | "order";
  initialServiceSlug?: string;
  initialQuery?: string;
  initialCategory?: string;
  initialSort?: CatalogSort;
};

function resolveInitialCategories(initialCategory?: string): Set<CatalogCategoryId> {
  if (
    initialCategory &&
    CATALOG_CATEGORIES.some((category) => category.id === initialCategory)
  ) {
    return new Set([initialCategory as CatalogCategoryId]);
  }
  return new Set();
}

function resolveSort(value?: string): CatalogSort {
  return CATALOG_SORTS.some((option) => option.value === value)
    ? (value as CatalogSort)
    : "popular";
}

export function OrderWorkspace({
  services,
  variant,
  initialServiceSlug,
  initialQuery = "",
  initialCategory = "",
  initialSort = "popular",
}: OrderWorkspaceProps) {
  const fallbackService =
    services.find((service) => service.slug === "email-signature-design") ??
    services[0];

  const resolvedInitialSlug =
    services.find((service) => service.slug === initialServiceSlug)?.slug ??
    fallbackService?.slug ??
    "";

  const [query, setQuery] = useState(initialQuery);
  const [categories, setCategories] = useState<Set<CatalogCategoryId>>(() =>
    resolveInitialCategories(initialCategory),
  );
  const [revisionsOnly, setRevisionsOnly] = useState(false);
  const [delivery, setDelivery] = useState<Set<DeliveryFilterId>>(new Set());
  const [sort, setSort] = useState<CatalogSort>(() => resolveSort(initialSort));
  const [desktopFiltersOpen, setDesktopFiltersOpen] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState(resolvedInitialSlug);

  const quickTagsRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileFiltersOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [mobileFiltersOpen]);

  const selectedService =
    services.find((service) => service.slug === selectedSlug) ??
    fallbackService;

  const filteredServices = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    let list = services;

    if (normalizedQuery) {
      list = list.filter((service) => {
        const haystack = [
          service.name,
          service.description,
          service.slug,
          getServiceCategoryLabel(service),
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(normalizedQuery);
      });
    }

    if (categories.size > 0) {
      list = list.filter((service) =>
        categories.has(getServiceCategoryId(service)),
      );
    }

    if (revisionsOnly) {
      list = list.filter((service) => service.revisionsIncluded >= 2);
    }

    if (delivery.size > 0) {
      const wantsDigital = delivery.has("digital");
      const wantsPrint = delivery.has("print");
      if (wantsDigital && !wantsPrint) {
        list = list.filter((service) =>
          getServiceDeliveryTypes(service).includes("digital"),
        );
      } else if (wantsPrint && !wantsDigital) {
        list = list.filter((service) =>
          getServiceDeliveryTypes(service).includes("print"),
        );
      }
    }

    return sortServices(list, sort);
  }, [services, query, categories, revisionsOnly, delivery, sort]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    categories.size > 0 ||
    revisionsOnly ||
    delivery.size > 0;

  function clearAllFilters() {
    setQuery("");
    setCategories(new Set());
    setRevisionsOnly(false);
    setDelivery(new Set());
  }

  function toggleCategory(id: CatalogCategoryId) {
    setCategories((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleDelivery(id: DeliveryFilterId) {
    setDelivery((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleSelectService(slug: string) {
    setSelectedSlug(slug);
    if (variant === "order") {
      const nextUrl = `/account/orders/new?service=${encodeURIComponent(slug)}`;
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", nextUrl);
        if (window.innerWidth < 1280 && panelRef.current) {
          const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
          ).matches;
          panelRef.current.scrollIntoView({
            behavior: reduceMotion ? "auto" : "smooth",
            block: "start",
          });
        }
      }
    }
  }

  function handleQuickTagClick(tag: (typeof QUICK_TAGS)[number]) {
    if (tag.kind === "category") {
      setCategories((current) => {
        const isActive =
          current.size === 1 && current.has(tag.categoryId as CatalogCategoryId);
        return isActive
          ? new Set()
          : new Set([tag.categoryId as CatalogCategoryId]);
      });
      setQuery("");
    } else if (tag.kind === "revisions") {
      setRevisionsOnly((current) => !current);
    } else if (tag.kind === "eft") {
      setDelivery((current) => {
        const next = new Set(current);
        if (next.has("eft")) next.delete("eft");
        else next.add("eft");
        return next;
      });
    }
  }

  function quickTagActive(tag: (typeof QUICK_TAGS)[number]) {
    if (tag.kind === "category") {
      return (
        categories.size === 1 &&
        categories.has(tag.categoryId as CatalogCategoryId)
      );
    }
    if (tag.kind === "revisions") return revisionsOnly;
    if (tag.kind === "eft") return delivery.has("eft");
    return false;
  }

  function scrollQuickTags() {
    const container = quickTagsRef.current;
    if (!container) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const atEnd =
      container.scrollLeft + container.clientWidth >=
      container.scrollWidth - 8;
    container.scrollBy({
      left: atEnd ? -container.clientWidth * 0.8 : container.clientWidth * 0.75,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  const activeCategoryLabel =
    categories.size === 1
      ? getCategoryLabel([...categories][0])
      : categories.size > 1
        ? "Filtered services"
        : "All services";

  const orderHeading =
    variant === "order" && selectedService
      ? getOrderHeroHeading(selectedService)
      : null;
  const heroSubject = orderHeading?.subject ?? "Design";
  const heroSuffix = orderHeading?.suffix ?? "Services";

  const breadcrumbLeaf =
    variant === "order" && selectedService
      ? selectedService.name
      : activeCategoryLabel;

  const gridClasses =
    variant === "order"
      ? desktopFiltersOpen
        ? "grid gap-6 lg:grid-cols-[252px_minmax(0,1fr)] xl:grid-cols-[252px_minmax(0,1fr)_360px]"
        : "grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]"
      : desktopFiltersOpen
        ? "grid gap-6 lg:grid-cols-[252px_minmax(0,1fr)]"
        : "grid gap-6";

  const filtersPanel = (idPrefix: string) => (
    <CatalogFilters
      idPrefix={idPrefix}
      categorySet={categories}
      onToggleCategory={toggleCategory}
      onClearCategories={() => setCategories(new Set())}
      revisionsOnly={revisionsOnly}
      onToggleRevisions={() => setRevisionsOnly((current) => !current)}
      delivery={delivery}
      onToggleDelivery={toggleDelivery}
      onClearAll={clearAllFilters}
      hasActiveFilters={hasActiveFilters}
    />
  );

  return (
    <div className="min-w-0 bg-white text-[#111827]">
      {/* Cream hero & discovery band */}
      <section className="bg-grain relative isolate overflow-hidden border-b border-[#E5E7EB] bg-[#FDF8F2]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="ambient-orb ambient-orb-a orb-gold -left-24 top-[-34%] h-[360px] w-[360px] opacity-35" />
          <div className="ambient-orb ambient-orb-b orb-warm right-[-6%] top-[-42%] h-[380px] w-[380px] opacity-30" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-5 pt-6 sm:px-6 sm:pb-6 sm:pt-7 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-[11px] font-semibold text-neutral-500 sm:text-xs">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link
                  href="/"
                  className="rounded-sm transition-colors hover:text-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A] focus-visible:ring-offset-2"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-neutral-400">
                »
              </li>
              <li>
                <Link
                  href="/services"
                  className="rounded-sm transition-colors hover:text-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A] focus-visible:ring-offset-2"
                >
                  Services
                </Link>
              </li>
              <li aria-hidden="true" className="text-neutral-400">
                »
              </li>
              <li aria-current="page" className="text-[#111827]">
                {breadcrumbLeaf}
              </li>
            </ol>
          </nav>

          <h1 className="hero-animate mt-4 max-w-4xl text-balance text-3xl font-black leading-[1.05] tracking-[-0.04em] text-[#111827] sm:text-5xl lg:text-6xl">
            <span className="text-[#C026D3]">{heroSubject}</span>
            {heroSuffix ? (
              <>
                {" "}
                <span>{heroSuffix}</span>
              </>
            ) : null}
          </h1>

          <p className="mt-3 max-w-2xl text-pretty text-sm leading-relaxed text-[#4B5563] sm:text-base">
            {brand.description}{" "}
            {variant === "order"
              ? "Share your brief and we will send EFT payment instructions on your order page."
              : "Clear starting prices in South African rand — pick a service and share your brief."}
          </p>

          <div className="relative mt-5">
            <div
              ref={quickTagsRef}
              className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 pr-12"
              aria-label="Quick service tags"
            >
              {QUICK_TAGS.map((tag) => {
                if (tag.kind === "link") {
                  return (
                    <Link
                      key={tag.id}
                      href={tag.href}
                      className="inline-flex min-h-9 shrink-0 items-center rounded-full border border-[#E5E7EB] bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-[#374151] transition-[border-color,background-color,color,transform] duration-200 hover:border-[#C49A1A] hover:bg-white hover:text-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A] focus-visible:ring-offset-2 active:scale-[0.97]"
                    >
                      {tag.label}
                    </Link>
                  );
                }
                const active = quickTagActive(tag);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => handleQuickTagClick(tag)}
                    aria-pressed={active}
                    className={cn(
                      "inline-flex min-h-9 shrink-0 items-center rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-[border-color,background-color,color,transform] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A] focus-visible:ring-offset-2 active:scale-[0.97]",
                      active
                        ? "border-[#111827] bg-[#111827] text-white"
                        : "border-[#E5E7EB] bg-white/90 text-[#374151] hover:border-[#C49A1A] hover:bg-white hover:text-[#111827]",
                    )}
                  >
                    {tag.label}
                  </button>
                );
              })}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#FDF8F2] via-[#FDF8F2]/85 to-transparent"
            />
            <button
              type="button"
              onClick={scrollQuickTags}
              aria-label="Scroll quick tags"
              className="absolute right-0 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111827] shadow-sm transition-[transform,border-color,background-color] duration-200 hover:border-[#C49A1A] hover:bg-[#FAF8F3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A] focus-visible:ring-offset-2 active:scale-95"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Toolbar */}
      <div className="border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setDesktopFiltersOpen((current) => !current)}
              aria-expanded={desktopFiltersOpen}
              className="hidden min-h-10 items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-bold text-[#111827] transition-[border-color,background-color,transform] duration-200 hover:border-[#C49A1A] hover:bg-[#FAF8F3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A] focus-visible:ring-offset-2 active:scale-[0.97] lg:inline-flex"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              {desktopFiltersOpen ? "Hide Filters" : "Show Filters"}
            </button>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((current) => !current)}
              aria-expanded={mobileFiltersOpen}
              aria-controls="mobile-filters-drawer"
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-bold text-[#111827] transition-[border-color,background-color,transform] duration-200 hover:border-[#C49A1A] hover:bg-[#FAF8F3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A] focus-visible:ring-offset-2 active:scale-[0.97] lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              {mobileFiltersOpen ? "Hide Filters" : "Show Filters"}
            </button>
            <Link
              href={variant === "order" ? "/services" : "/#services"}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-2.5 py-2 text-xs font-semibold text-neutral-600 transition-colors hover:text-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A] focus-visible:ring-offset-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to services
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="catalog-sort"
              className="text-[11px] font-bold uppercase tracking-[0.12em] text-neutral-500"
            >
              Sort
            </label>
            <div className="relative">
              <select
                id="catalog-sort"
                value={sort}
                onChange={(event) => setSort(event.target.value as CatalogSort)}
                className="h-10 appearance-none rounded-full border border-[#E5E7EB] bg-white pl-4 pr-9 text-xs font-bold text-[#111827] outline-none transition-colors hover:border-[#C49A1A] focus-visible:border-[#C49A1A] focus-visible:ring-2 focus-visible:ring-[#C49A1A]/30"
              >
                {CATALOG_SORTS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Workspace */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className={gridClasses}>
          {desktopFiltersOpen ? (
            <aside
              aria-label="Service filters"
              className="hidden min-w-0 lg:block"
            >
              <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-[0_14px_35px_-30px_rgba(17,24,39,0.35)]">
                {filtersPanel("desktop")}
              </div>
            </aside>
          ) : null}

          <section aria-label="Service catalogue" className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-neutral-600">
                Showing{" "}
                <span className="font-black text-[#111827]">
                  {filteredServices.length}
                </span>{" "}
                of{" "}
                <span className="font-black text-[#111827]">
                  {services.length}
                </span>{" "}
                services
                {query.trim() ? (
                  <>
                    {" "}
                    for{" "}
                    <span className="font-black text-[#111827]">
                      “{query.trim()}”
                    </span>
                  </>
                ) : null}
              </p>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-[11px] font-bold text-[#7a6112] underline decoration-[#C49A1A] underline-offset-4 transition-colors hover:text-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A]"
                >
                  Clear all
                </button>
              ) : null}
            </div>

            {services.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#D1D5DB] bg-[#FAF8F3]/60 px-6 py-12 text-center">
                <p className="text-base font-black text-[#111827]">
                  The catalogue is being prepared
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-neutral-600">
                  Our service list is being updated. View the rate card or get
                  in touch and we&apos;ll help you find the right starting
                  point.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <Link
                    href="/rate-card"
                    className="inline-flex h-10 items-center rounded-full bg-[#8CE043] px-5 text-xs font-bold text-[#111827] transition-colors hover:bg-[#7BCE36]"
                  >
                    View rate card
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex h-10 items-center rounded-full border border-[#111827] px-5 text-xs font-bold text-[#111827] transition-colors hover:bg-[#111827] hover:text-white"
                  >
                    Contact us
                  </Link>
                </div>
              </div>
            ) : filteredServices.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#D1D5DB] bg-[#FAF8F3]/60 px-6 py-12 text-center">
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#C49A1A] ring-1 ring-[#E5E7EB]">
                  <Search className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-3 text-base font-black text-[#111827]">
                  No services match those filters
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-neutral-600">
                  Try a different keyword or clear a filter to see the full
                  catalogue.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-5 inline-flex h-10 items-center rounded-full bg-[#8CE043] px-5 text-xs font-bold text-[#111827] transition-colors hover:bg-[#7BCE36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A] focus-visible:ring-offset-2"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <ul
                className={cn(
                  "grid gap-4 sm:grid-cols-2 sm:gap-5",
                  variant === "services" &&
                    "xl:grid-cols-3",
                )}
              >
                {filteredServices.map((service, index) => (
                  <li key={service.id} className="min-w-0">
                    <div
                      className="hero-animate h-full"
                      style={{
                        animationDelay: `${Math.min(index % 8, 7) * 35}ms`,
                      }}
                    >
                      <ServiceCard
                        service={service}
                        variant={variant}
                        selected={
                          variant === "order" &&
                          service.slug === selectedService?.slug
                        }
                        onSelect={handleSelectService}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-6 rounded-3xl border border-[#E5E7EB] bg-[#FAF8F3]/70 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
              <div>
                <p className="text-sm font-black tracking-tight text-[#111827]">
                  Not sure which service fits?
                </p>
                <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                  Tell us what you need and we&apos;ll help you find the right
                  starting point. Custom quotes are available for larger
                  projects.
                </p>
              </div>
              <Link
                href="/contact"
                className="mt-4 inline-flex h-10 shrink-0 items-center rounded-full border border-[#111827] bg-white px-5 text-xs font-bold text-[#111827] transition-colors hover:bg-[#111827] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A] focus-visible:ring-offset-2 sm:mt-0"
              >
                Contact us
              </Link>
            </div>
          </section>

          {variant === "order" && selectedService ? (
            <aside
              ref={panelRef}
              id="order-brief"
              aria-label="Order brief"
              className={cn(
                "order-first min-w-0 scroll-mt-24 lg:order-none",
                desktopFiltersOpen && "lg:col-span-2 xl:col-span-1",
              )}
            >
              <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-[0_22px_55px_-34px_rgba(17,24,39,0.4)] xl:sticky xl:top-24 xl:max-h-[calc(100vh-7rem)] xl:overflow-y-auto">
                <div className="mb-4 border-b border-[#E5E7EB] pb-4">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#7a6112]">
                    Order brief
                  </p>
                  <h2 className="mt-1 text-2xl font-black tracking-[-0.03em] text-[#111827]">
                    New order
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                    Share your brief and we will send EFT payment instructions
                    on your order page.
                  </p>
                </div>
                <OrderForm key={selectedService.id} service={selectedService} />
              </div>
            </aside>
          ) : null}
        </div>
      </div>

      {/* FAQ */}
      <section className="border-t border-[#E5E7EB] bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 text-center">
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#7a6112]">
              Ordering &amp; payment
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-[-0.03em] text-[#111827] sm:text-3xl">
              Questions before you order?
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-neutral-600">
              Straight answers about EFT orders, revisions, timelines and
              tracking your design in the client portal.
            </p>
          </div>
          <CatalogFaq />
        </div>
      </section>

      {/* Mobile filter drawer */}
      {mobileFiltersOpen ? (
        <div
          id="mobile-filters-drawer"
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter services"
        >
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setMobileFiltersOpen(false)}
            className="absolute inset-0 h-full w-full cursor-default bg-[#111827]/45 backdrop-blur-[2px]"
          />
          <div className="absolute inset-y-0 left-0 flex w-[min(320px,88vw)] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] px-4 py-3">
              <p className="text-sm font-black text-[#111827]">Filters</p>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] text-[#111827] transition-colors hover:bg-[#FAF8F3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {filtersPanel("mobile")}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-full bg-[#8CE043] px-5 text-sm font-bold text-[#111827] transition-colors hover:bg-[#7BCE36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A] focus-visible:ring-offset-2"
              >
                Show {filteredServices.length}{" "}
                {filteredServices.length === 1 ? "service" : "services"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Announce filter/category state for assistive tech */}
      <span className="sr-only" aria-live="polite">
        {filteredServices.length} services shown
        {categories.size > 0
          ? ` in ${[...categories].map(formatCategoryLabel).join(", ")}`
          : ""}
        {query.trim() ? ` matching ${query.trim()}` : ""}
      </span>
    </div>
  );
}
