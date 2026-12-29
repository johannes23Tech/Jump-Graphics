import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { AuthorizationError, requirePermission } from "@/lib/auth/require-role";
import { PERMISSIONS } from "@/lib/permissions/permissions";
import { formatRevisions, formatZar } from "@/lib/services/format";
import { mapServiceRow, type Service, type ServiceRow } from "@/lib/services/types";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Services | JUMP GRAPHICS",
};

type ServicesLoadResult =
  | { ok: true; services: Service[] }
  | { ok: false; reason: "forbidden" | "error"; message?: string };

export default function AdminServicesPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:py-20">
      <Link
        href="/admin"
        className="text-sm font-medium text-neutral-600 underline decoration-brand-gold underline-offset-4 hover:text-brand-black"
      >
        Back to admin
      </Link>
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-brand-black">
            Services
          </h1>
          <p className="mt-3 text-neutral-600">
            Manage the services and prices shown on the public website.
          </p>
        </div>
        <Link
          href="/admin/services/new"
          className={buttonClasses("gold", "md")}
        >
          New service
        </Link>
      </div>

      <div className="mt-8">
        <Suspense
          fallback={
            <p className="text-sm text-neutral-600">Loading services…</p>
          }
        >
          <ServicesContent />
        </Suspense>
      </div>
    </section>
  );
}

async function loadAdminServices(): Promise<ServicesLoadResult> {
  try {
    await requirePermission(PERMISSIONS.SERVICES_MANAGE);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return { ok: false, reason: "forbidden" };
    }

    throw error;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("services")
    .select(
      "id, slug, name, description, price_cents, revisions_included, is_active, sort_order",
    )
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    return {
      ok: false,
      reason: "error",
      message: `Failed to load services: ${error.message}`,
    };
  }

  return {
    ok: true,
    services: ((data ?? []) as ServiceRow[]).map(mapServiceRow),
  };
}

async function ServicesContent() {
  const result = await loadAdminServices();

  if (!result.ok) {
    if (result.reason === "forbidden") {
      return (
        <Alert variant="danger">
          <AlertTitle>Access denied</AlertTitle>
          <AlertDescription>
            Managing services requires the <code>services.manage</code>{" "}
            permission.
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <Alert variant="danger">
        <AlertTitle>Could not load services</AlertTitle>
        <AlertDescription>{result.message}</AlertDescription>
      </Alert>
    );
  }

  if (result.services.length === 0) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-brand-black">
            No services yet
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            The public services page and rate card show an honest placeholder
            until you add and activate real services.
          </p>
        </CardHeader>
      </Card>
    );
  }

  return (
    <ul className="space-y-4">
      {result.services.map((service) => (
        <li key={service.id}>
          <Card>
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-brand-black">
                    {service.name}
                  </h2>
                  <Badge variant={service.isActive ? "success" : "neutral"}>
                    {service.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <p className="mt-1 break-all text-xs text-neutral-600">
                  /{service.slug}
                </p>
                <p className="mt-2 whitespace-pre-line text-sm text-neutral-700">
                  {service.description}
                </p>
                <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-neutral-600">
                  <div>
                    <dt className="sr-only">Price</dt>
                    <dd className="font-semibold text-brand-black">
                      {formatZar(service.priceCents)}
                    </dd>
                  </div>
                  <div>
                    <dt className="sr-only">Revisions</dt>
                    <dd>{formatRevisions(service.revisionsIncluded)}</dd>
                  </div>
                  <div>
                    <dt className="sr-only">Sort order</dt>
                    <dd>Sort order {service.sortOrder}</dd>
                  </div>
                </dl>
              </div>
              <Link
                href={`/admin/services/${service.id}/edit`}
                className={buttonClasses("outline", "sm")}
              >
                Edit
              </Link>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
