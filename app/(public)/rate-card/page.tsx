import type { Metadata } from "next";
import Link from "next/link";
import { Info } from "lucide-react";

import { buttonClasses } from "@/components/ui/button";
import { formatRevisions, formatZar } from "@/lib/services/format";
import { getActiveServices } from "@/lib/services/get-active-services";

export const metadata: Metadata = {
  title: "Rate Card | JUMP GRAPHICS",
  description:
    "Current JUMP GRAPHICS rates for design services, with revisions included.",
};

const stableUrlNote =
  "This page is the destination of our printed QR code, so it remains a stable URL.";

export default async function RateCardPage() {
  const services = await getActiveServices();

  return (
    <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <header className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold-dark">
          Transparent pricing
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-brand-black sm:text-5xl">
          RATE CARD
        </h1>
        <p className="mt-4 text-base leading-relaxed text-neutral-700 sm:text-lg">
          Current rates for our services. All prices are in South African rand.
        </p>
      </header>

      {services.length === 0 ? (
        <div className="mt-10 rounded-xl border border-neutral-200 bg-white p-7 shadow-sm">
          <p className="text-base leading-relaxed text-neutral-700">
            Our rate card is being finalised and will be published here.{" "}
            {stableUrlNote}
          </p>
          <div className="mt-6">
            <Link href="/contact" className={buttonClasses("gold", "md")}>
              Contact us
            </Link>
          </div>
        </div>
      ) : (
        <>
          <ul className="mt-10 divide-y divide-neutral-200 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
            {services.map((service) => (
              <li
                key={service.id}
                className="flex flex-col gap-3 p-5 transition-colors hover:bg-brand-surface/60 sm:flex-row sm:items-start sm:justify-between sm:gap-8 sm:p-6"
              >
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-brand-black sm:text-lg">
                    {service.name}
                  </h2>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-neutral-600">
                    {service.description}
                  </p>
                  <p className="mt-2.5 inline-flex rounded-full bg-brand-surface px-2.5 py-0.5 text-xs font-semibold text-neutral-700">
                    {formatRevisions(service.revisionsIncluded)}
                  </p>
                </div>
                <p className="shrink-0 text-lg font-black text-brand-black sm:text-right sm:text-xl">
                  {formatZar(service.priceCents)}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-6 space-y-3">
            <p className="text-sm leading-relaxed text-neutral-700">
              All packages include high-resolution, print-ready files. Source
              files (AI, PSD, PDF, SVG) available where applicable. Custom
              quotes are available for larger projects.
            </p>
            <p className="flex items-start gap-2.5 rounded-lg border border-neutral-200 bg-brand-surface px-4 py-3 text-xs leading-relaxed text-neutral-600">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold-dark"
                aria-hidden="true"
              />
              <span>{stableUrlNote}</span>
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/services" className={buttonClasses("gold", "md")}>
              Order a design
            </Link>
            <Link href="/contact" className={buttonClasses("outline", "md")}>
              Contact us
            </Link>
          </div>
        </>
      )}
    </main>
  );
}
