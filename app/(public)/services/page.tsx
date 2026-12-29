import type { Metadata } from "next";
import { Suspense } from "react";

import { OrderWorkspace } from "@/components/catalog/order-workspace";
import type { CatalogSort } from "@/config/catalog";
import { getActiveServices } from "@/lib/services/get-active-services";

import ServicesLoading from "./loading";

export const metadata: Metadata = {
  title: "Services & Pricing | JUMP GRAPHICS",
  description:
    "Browse current graphic design services and starting prices in South African rand.",
};

type ServicesSearchParams = Promise<{
  q?: string;
  category?: string;
  sort?: string;
}>;

async function ServicesContent({
  searchParams,
}: {
  searchParams: ServicesSearchParams;
}) {
  const [services, params] = await Promise.all([
    getActiveServices(),
    searchParams,
  ]);

  const query = typeof params.q === "string" ? params.q.slice(0, 80) : "";
  const category =
    typeof params.category === "string" ? params.category.slice(0, 60) : "";
  const sort = (
    typeof params.sort === "string" ? params.sort : "popular"
  ) as CatalogSort;

  return (
    <OrderWorkspace
      key={`${query}|${category}|${sort}`}
      services={services}
      variant="services"
      initialQuery={query}
      initialCategory={category}
      initialSort={sort}
    />
  );
}

export default function ServicesPage({
  searchParams,
}: {
  searchParams: ServicesSearchParams;
}) {
  return (
    <Suspense fallback={<ServicesLoading />}>
      <ServicesContent searchParams={searchParams} />
    </Suspense>
  );
}
