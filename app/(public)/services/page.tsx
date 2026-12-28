import type { Metadata } from "next";
import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
    <main className="mx-auto max-w-5xl px-4 py-24">
      <h1 className="text-4xl font-black tracking-tight">Services</h1>

      {services.length === 0 ? (
        <>
          <p className="mt-4 text-lg text-neutral-600">
            The full service catalogue is being prepared. In the meantime,
            please contact us to discuss your project or view our rate card.
          </p>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <Link href="/rate-card" className={buttonClasses("gold", "md")}>
              View rate card
            </Link>
            <Link href="/contact" className={buttonClasses("outline", "md")}>
              Contact us
            </Link>
          </div>
        </>
      ) : (
        <>
          <p className="mt-4 max-w-2xl text-lg text-neutral-600">
            Current services and starting prices. All prices are in South
            African rand.
          </p>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2">
            {services.map((service) => (
              <li key={service.id}>
                <Card className="flex h-full flex-col">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <h2 className="text-xl font-bold text-brand-black">
                        {service.name}
                      </h2>
                      <p className="shrink-0 text-lg font-black text-brand-black">
                        {formatZar(service.priceCents)}
                      </p>
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm text-neutral-600">
                      {service.description}
                    </p>
                  </CardHeader>
                  <CardContent className="mt-auto flex items-center justify-between gap-4">
                    <span className="text-sm text-neutral-600">
                      {formatRevisions(service.revisionsIncluded)}
                    </span>
                    <Link
                      href={`/account/orders/new?service=${encodeURIComponent(service.slug)}`}
                      className={buttonClasses("gold", "sm")}
                    >
                      Order
                    </Link>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-neutral-600">
            All packages include high-resolution, print-ready files. Source
            files (AI, PSD, PDF, SVG) available where applicable. Custom quotes
            are available for larger projects.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Link href="/rate-card" className={buttonClasses("outline", "md")}>
              View rate card
            </Link>
            <Link href="/contact" className={buttonClasses("gold", "md")}>
              Contact us
            </Link>
          </div>
        </>
      )}
    </main>
  );
}
