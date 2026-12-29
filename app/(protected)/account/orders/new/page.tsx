import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { OrderWorkspace } from "@/components/catalog/order-workspace";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { buttonClasses } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/require-user";
import { getActiveServices } from "@/lib/services/get-active-services";

import NewOrderLoading from "./loading";

export const metadata: Metadata = {
  title: "New order | JUMP GRAPHICS",
};

type NewOrderSearchParams = Promise<{ service?: string }>;

async function NewOrderContent({
  searchParams,
}: {
  searchParams: NewOrderSearchParams;
}) {
  await requireUser();

  const [services, params] = await Promise.all([
    getActiveServices(),
    searchParams,
  ]);

  if (services.length === 0) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-14 sm:py-20">
        <Alert variant="warning">
          <AlertTitle>The catalogue is being updated</AlertTitle>
          <AlertDescription>
            No services are available to order right now. View the rate card or
            contact us and we&apos;ll help you get started.
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/rate-card" className={buttonClasses("gold", "sm")}>
                View rate card
              </Link>
              <Link href="/contact" className={buttonClasses("outline", "sm")}>
                Contact us
              </Link>
            </div>
          </AlertDescription>
        </Alert>
      </section>
    );
  }

  const requestedSlug = params.service;
  const initialService =
    services.find((service) => service.slug === requestedSlug) ??
    services.find((service) => service.slug === "email-signature-design") ??
    services[0];

  return (
    <OrderWorkspace
      key={`order|${initialService.slug}`}
      services={services}
      variant="order"
      initialServiceSlug={initialService.slug}
    />
  );
}

export default function NewOrderPage({
  searchParams,
}: {
  searchParams: NewOrderSearchParams;
}) {
  return (
    <Suspense fallback={<NewOrderLoading />}>
      <NewOrderContent searchParams={searchParams} />
    </Suspense>
  );
}
