"use client";

import { FileText, RotateCcw } from "lucide-react";
import Link from "next/link";

import {
  CATALOG_CATEGORIES,
  DELIVERY_FILTERS,
  type CatalogCategoryId,
} from "@/config/catalog";
import { cn } from "@/lib/utils/cn";

export type DeliveryFilterId = "digital" | "print" | "eft";

type CatalogFiltersProps = {
  idPrefix: string;
  categorySet: Set<CatalogCategoryId>;
  onToggleCategory: (id: CatalogCategoryId) => void;
  onClearCategories: () => void;
  revisionsOnly: boolean;
  onToggleRevisions: () => void;
  delivery: Set<DeliveryFilterId>;
  onToggleDelivery: (id: DeliveryFilterId) => void;
  onClearAll: () => void;
  hasActiveFilters: boolean;
};

const checkboxClasses =
  "h-4 w-4 shrink-0 cursor-pointer rounded border-[#D1D5DB] accent-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A] focus-visible:ring-offset-2";

function FilterHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-[11px] font-black uppercase tracking-[0.16em] text-[#111827]">
      {children}
    </h3>
  );
}

export function CatalogFilters({
  idPrefix,
  categorySet,
  onToggleCategory,
  onClearCategories,
  revisionsOnly,
  onToggleRevisions,
  delivery,
  onToggleDelivery,
  onClearAll,
  hasActiveFilters,
}: CatalogFiltersProps) {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-black tracking-tight text-[#111827]">
          Filters
        </p>
        <button
          type="button"
          onClick={onClearAll}
          disabled={!hasActiveFilters}
          className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-bold text-[#7a6112] transition-colors hover:bg-[#FAF8F3] hover:text-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          Clear all
        </button>
      </div>

      <div className="border-t border-[#E5E7EB] pt-4">
        <FilterHeading>Categories</FilterHeading>
        <ul className="mt-3 space-y-2.5">
          <li>
            <label
              htmlFor={`${idPrefix}-category-all`}
              className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-[#111827]"
            >
              <input
                id={`${idPrefix}-category-all`}
                type="checkbox"
                checked={categorySet.size === 0}
                onChange={onClearCategories}
                className={checkboxClasses}
              />
              Services
            </label>
          </li>
          {CATALOG_CATEGORIES.map((category) => (
            <li key={category.id}>
              <label
                htmlFor={`${idPrefix}-category-${category.id}`}
                className="flex cursor-pointer items-start gap-2.5 text-xs leading-snug text-[#374151] transition-colors hover:text-[#111827]"
              >
                <input
                  id={`${idPrefix}-category-${category.id}`}
                  type="checkbox"
                  checked={categorySet.has(category.id)}
                  onChange={() => onToggleCategory(category.id)}
                  className={cn(checkboxClasses, "mt-0.5")}
                />
                <span>{category.label}</span>
              </label>
            </li>
          ))}
          <li>
            <Link
              href="/rate-card"
              className="flex items-center gap-2 rounded-lg px-1 py-1 text-xs font-semibold text-[#7a6112] transition-colors hover:text-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A]"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              Rate Card
            </Link>
          </li>
        </ul>
      </div>

      <div className="border-t border-[#E5E7EB] pt-4">
        <FilterHeading>Turnaround / Revisions</FilterHeading>
        <ul className="mt-3 space-y-2.5">
          <li>
            <label
              htmlFor={`${idPrefix}-revisions`}
              className="flex cursor-pointer items-center gap-2.5 text-xs leading-snug text-[#374151] transition-colors hover:text-[#111827]"
            >
              <input
                id={`${idPrefix}-revisions`}
                type="checkbox"
                checked={revisionsOnly}
                onChange={onToggleRevisions}
                className={checkboxClasses}
              />
              2 revisions included
            </label>
          </li>
        </ul>
        <p className="mt-2 text-[11px] leading-relaxed text-neutral-500">
          Timeline confirmed after payment is verified.
        </p>
      </div>

      <div className="border-t border-[#E5E7EB] pt-4">
        <FilterHeading>Delivery</FilterHeading>
        <ul className="mt-3 space-y-2.5">
          {DELIVERY_FILTERS.map((item) => (
            <li key={item.id}>
              <label
                htmlFor={`${idPrefix}-delivery-${item.id}`}
                className="flex cursor-pointer items-start gap-2.5 text-xs leading-snug text-[#374151] transition-colors hover:text-[#111827]"
              >
                <input
                  id={`${idPrefix}-delivery-${item.id}`}
                  type="checkbox"
                  checked={delivery.has(item.id)}
                  onChange={() => onToggleDelivery(item.id)}
                  className={cn(checkboxClasses, "mt-0.5")}
                />
                <span>{item.label}</span>
              </label>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAF8F3] p-3.5">
        <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#7a6112]">
          Good to know
        </p>
        <p className="mt-1.5 text-[11px] leading-relaxed text-neutral-600">
          First payment is EFT only. We verify your proof of payment before
          design work begins.
        </p>
      </div>
    </div>
  );
}
