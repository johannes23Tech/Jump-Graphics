import type { Metadata } from "next";
import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Reveal } from "@/components/ui/reveal";
import { formatRevisions, formatZar } from "@/lib/services/format";
import { getActiveServices } from "@/lib/services/get-active-services";

export const metadata: Metadata = {
  title: "Services & Pricing | JUMP GRAPHICS",
  description:
    "Browse current graphic design services and starting prices in South African rand.",
};

export default async function ServicesPage() {
  const services = await getActiveServices();

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <header className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold-dark">
          Services &amp; pricing
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-brand-black sm:text-5xl">
          Services
        </h1>
        <p className="mt-4 text-base leading-relaxed text-neutral-700 sm:text-lg">
          Current services and starting prices. All prices are in South African
          rand.
        </p>
      </header>

      {services.length === 0 ? (
        <div className="mt-10 rounded-xl border border-neutral-200 bg-white p-7 shadow-sm">
          <p className="text-base leading-relaxed text-neutral-700">
            The full service catalogue is being prepared. In the meantime,
            please contact us to discuss your project or view our rate card.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/rate-card" className={buttonClasses("gold", "md")}>
              View rate card
            </Link>
            <Link href="/contact" className={buttonClasses("outline", "md")}>
              Contact us
            </Link>
          </div>
        </div>
      ) : (
        <>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => (
              <li key={service.id} className="h-full">
                <Reveal
                  delay={Math.min(index % 3, 2) * 60}
                  className="h-full"
                >
                  <Card className="card-lift flex h-full flex-col">
                    <CardHeader className="flex-1 pb-5">
                      <div className="flex items-start justify-between gap-4">
                        <h2 className="text-lg font-bold leading-snug text-brand-black">
                          {service.name}
                        </h2>
                        <p className="shrink-0 rounded-lg bg-brand-surface px-2.5 py-1 text-sm font-black text-brand-black">
                          {formatZar(service.priceCents)}
                        </p>
                      </div>
                      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-neutral-600">
                        {service.description}
                      </p>
                    </CardHeader>
                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-neutral-100 px-6 py-4">
                      <span className="min-w-0 text-xs font-semibold uppercase tracking-wide text-neutral-600">
                        {formatRevisions(service.revisionsIncluded)}
                      </span>
                      <Link
                        href={`/account/orders/new?service=${encodeURIComponent(service.slug)}`}
                        className={buttonClasses(
                          "outline",
                          "sm",
                          "shrink-0 whitespace-nowrap",
                        )}
                      >
                        Order this design
                      </Link>
                    </div>
                  </Card>
                </Reveal>
              </li>
            ))}
          </ul>

          <p className="mt-8 text-sm leading-relaxed text-neutral-600">
            All packages include high-resolution, print-ready files. Source
            files (AI, PSD, PDF, SVG) available where applicable. Custom quotes
            are available for larger projects.
          </p>

          <div className="mt-10 flex flex-col gap-5 rounded-xl border border-neutral-200 bg-brand-surface p-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
            <div>
              <p className="text-base font-bold text-brand-black">
                Not sure which service fits?
              </p>
              <p className="mt-1 text-sm leading-relaxed text-neutral-600">
                Tell us what you need and we&apos;ll help you find the right
                starting point.
              </p>
            </div>
            <Link
              href="/contact"
              className={buttonClasses("gold", "md", "shrink-0")}
            >
              Contact us
            </Link>
          </div>
        </>
      )}
    </main>
  );
}
