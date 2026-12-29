import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { OrderForm } from "@/components/orders/order-form";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/require-user";
import { formatRevisions, formatZar } from "@/lib/services/format";
import { getActiveServices } from "@/lib/services/get-active-services";

export const metadata: Metadata = {
  title: "New order | JUMP GRAPHICS",
};

export default function NewOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-14 sm:py-20">
      <Link
        href="/services"
        className="text-sm font-medium text-neutral-600 underline decoration-brand-gold underline-offset-4 hover:text-brand-black"
      >
        Back to services
      </Link>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-brand-black">
        New order
      </h1>
      <p className="mt-3 text-neutral-600">
        Share your brief and we will send EFT payment instructions on your order
        page.
      </p>

      <div className="mt-8">
        <Suspense
          fallback={
            <p className="text-sm text-neutral-600">Loading service…</p>
          }
        >
          <NewOrderContent searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}

async function NewOrderContent({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  await requireUser();

  const { service: slug } = await searchParams;

  if (!slug) {
    return (
      <Alert variant="warning">
        <AlertTitle>Choose a service first</AlertTitle>
        <AlertDescription>
          Pick a service from the services page to start an order.
          <div className="mt-4">
            <Link href="/services" className={buttonClasses("gold", "sm")}>
              Browse services
            </Link>
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  const services = await getActiveServices();
  const service = services.find((item) => item.slug === slug);

  if (!service) {
    return (
      <Alert variant="warning">
        <AlertTitle>Service not available</AlertTitle>
        <AlertDescription>
          This service is not in the current catalogue.
          <div className="mt-4">
            <Link href="/services" className={buttonClasses("gold", "sm")}>
              Browse services
            </Link>
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-bold text-brand-black">{service.name}</h2>
        <p className="mt-2 whitespace-pre-line text-sm text-neutral-600">
          {service.description}
        </p>
        <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
          <span className="text-lg font-black text-brand-black">
            {formatZar(service.priceCents)}
          </span>
          <span className="text-neutral-600">
            {formatRevisions(service.revisionsIncluded)}
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <OrderForm service={service} />
      </CardContent>
    </Card>
  );
}
