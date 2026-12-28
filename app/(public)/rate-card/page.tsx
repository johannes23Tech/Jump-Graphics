import type { Metadata } from "next";
import Link from "next/link";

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
    <main className="mx-auto max-w-4xl px-4 py-24">
      <h1 className="text-4xl font-black tracking-tight">RATE CARD</h1>

      {services.length === 0 ? (
        <>
          <p className="mt-4 text-lg text-neutral-600">
            Our rate card is being finalised and will be published here.{" "}
            {stableUrlNote}
          </p>
          <div className="mt-8">
            <Link href="/contact" className={buttonClasses("gold", "md")}>
              Contact us
            </Link>
          </div>
        </>
      ) : (
        <>
          <p className="mt-4 text-lg text-neutral-600">
            Current rates for our services. All prices are in South African
            rand.
          </p>

          <ul className="mt-10 divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
            {services.map((service) => (
              <li
                key={service.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between sm:gap-6"
              >
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-brand-black">
                    {service.name}
                  </h2>
                  <p className="mt-1 whitespace-pre-line text-sm text-neutral-600">
                    {service.description}
                  </p>
                  <p className="mt-2 text-xs text-neutral-500">
                    {formatRevisions(service.revisionsIncluded)}
                  </p>
                </div>
                <p className="shrink-0 text-lg font-black text-brand-black">
                  {formatZar(service.priceCents)}
                </p>
              </li>
            ))}
          </ul>

          <p className="mt-6 text-sm text-neutral-600">
            All packages include high-resolution, print-ready files. Source
            files (AI, PSD, PDF, SVG) available where applicable. Custom quotes
            are available for larger projects.
          </p>
          <p className="mt-4 text-sm text-neutral-500">{stableUrlNote}</p>
          <div className="mt-6 flex flex-col gap-4 sm:flex-row">
            <Link href="/contact" className={buttonClasses("gold", "md")}>
              Contact us
            </Link>
            <Link href="/services" className={buttonClasses("outline", "md")}>
              View services
            </Link>
          </div>
        </>
      )}
    </main>
  );
}
