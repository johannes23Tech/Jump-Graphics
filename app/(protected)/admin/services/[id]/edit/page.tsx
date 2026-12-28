import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ServiceForm } from "@/components/admin/service-form";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { AuthorizationError, requirePermission } from "@/lib/auth/require-role";
import { PERMISSIONS } from "@/lib/permissions/permissions";
import { mapServiceRow, type Service, type ServiceRow } from "@/lib/services/types";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Edit service | JUMP GRAPHICS",
};

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type EditServiceLoadResult =
  | { ok: true; service: Service }
  | { ok: false; reason: "forbidden" | "not-found" | "error"; message?: string };

export default function EditServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-20 sm:py-24">
      <Link
        href="/admin/services"
        className="text-sm font-medium text-neutral-600 underline decoration-brand-gold underline-offset-4 hover:text-brand-black"
      >
        Back to services
      </Link>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-brand-black">
        Edit service
      </h1>
      <p className="mt-3 text-neutral-600">
        Changes are applied to the public services page and rate card after
        saving.
      </p>

      <div className="mt-8">
        <Suspense
          fallback={
            <p className="text-sm text-neutral-500">Loading service…</p>
          }
        >
          <EditServiceContent params={params} />
        </Suspense>
      </div>
    </section>
  );
}

async function loadService(id: string): Promise<EditServiceLoadResult> {
  try {
    await requirePermission(PERMISSIONS.SERVICES_MANAGE);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return { ok: false, reason: "forbidden" };
    }

    throw error;
  }

  if (!uuidPattern.test(id)) {
    return { ok: false, reason: "not-found" };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("services")
    .select(
      "id, slug, name, description, price_cents, revisions_included, is_active, sort_order",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return {
      ok: false,
      reason: "error",
      message: `Failed to load service: ${error.message}`,
    };
  }

  if (!data) {
    return { ok: false, reason: "not-found" };
  }

  return { ok: true, service: mapServiceRow(data as ServiceRow) };
}

async function EditServiceContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await loadService(id);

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

    if (result.reason === "not-found") {
      return (
        <Alert variant="warning">
          <AlertTitle>Service not found</AlertTitle>
          <AlertDescription>
            This service does not exist or you do not have access to it.
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <Alert variant="danger">
        <AlertTitle>Could not load service</AlertTitle>
        <AlertDescription>{result.message}</AlertDescription>
      </Alert>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-bold text-brand-black">
          {result.service.name}
        </h2>
        <p className="mt-1 text-sm text-neutral-600">
          Prices are entered in South African rand.
        </p>
      </CardHeader>
      <CardContent>
        <ServiceForm service={result.service} />
      </CardContent>
    </Card>
  );
}
