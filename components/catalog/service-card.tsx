"use client";

import { ArrowUpRight, Check } from "lucide-react";
import Link from "next/link";

import { ServicePreviewArt } from "@/components/catalog/service-preview-art";
import { getServiceCategoryLabel } from "@/config/catalog";
import { formatRevisions, formatZar } from "@/lib/services/format";
import type { Service } from "@/lib/services/types";
import { cn } from "@/lib/utils/cn";

type ServiceCardProps = {
  service: Service;
  variant: "services" | "order";
  selected?: boolean;
  onSelect?: (slug: string) => void;
};

export function ServiceCard({
  service,
  variant,
  selected = false,
  onSelect,
}: ServiceCardProps) {
  const categoryLabel = getServiceCategoryLabel(service);
  const orderHref = `/account/orders/new?service=${encodeURIComponent(service.slug)}`;

  const actionClasses = cn(
    "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full px-4 text-xs font-bold transition-[background-color,color,transform,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A1A] focus-visible:ring-offset-2 active:scale-[0.97]",
    selected
      ? "bg-[#111827] text-white"
      : "bg-[#8CE043] text-[#111827] shadow-sm hover:bg-[#7BCE36] hover:shadow-md",
  );

  return (
    <article
      className={cn(
        "card-lift group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border bg-white transition-shadow",
        selected
          ? "border-[#111827] ring-2 ring-[#111827]/10"
          : "border-[#E5E7EB]",
      )}
    >
      <div className="relative aspect-video w-full overflow-hidden border-b border-[#E5E7EB] bg-[#FAF8F3]">
        <ServicePreviewArt service={service} />
        <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#111827] shadow-sm ring-1 ring-black/5 backdrop-blur-sm">
          {categoryLabel}
        </span>
        {selected ? (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#111827] px-2.5 py-1 text-[10px] font-bold text-white shadow-sm">
            <Check className="h-3 w-3 text-[#8CE043]" aria-hidden="true" />
            Selected
          </span>
        ) : (
          <span className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-2 items-center justify-end bg-gradient-to-t from-black/45 to-transparent p-3 opacity-0 transition-[opacity,transform] duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#111827] shadow-sm">
              Preview
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </span>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 text-sm font-black leading-snug tracking-tight text-[#111827] sm:text-[15px]">
            {service.name}
          </h3>
          <p className="shrink-0 text-sm font-black text-[#111827]">
            {formatZar(service.priceCents)}
          </p>
        </div>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-neutral-600">
          {service.description}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-neutral-600">
          <span className="rounded-full bg-[#FAF8F3] px-2.5 py-1 ring-1 ring-[#E5E7EB]">
            {formatRevisions(service.revisionsIncluded)}
          </span>
          <span className="rounded-full bg-[#FAF8F3] px-2.5 py-1 ring-1 ring-[#E5E7EB]">
            EFT order
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="text-[11px] font-medium text-neutral-500">
            Price in ZAR
          </span>
          {variant === "order" ? (
            <button
              type="button"
              onClick={() => onSelect?.(service.slug)}
              className={actionClasses}
              aria-pressed={selected}
            >
              {selected ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Selected
                </>
              ) : (
                "Select service"
              )}
            </button>
          ) : (
            <Link href={orderHref} className={actionClasses}>
              Select service
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
