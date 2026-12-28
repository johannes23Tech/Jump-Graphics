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

export const metadata: Metadata = {
  title: "New service | JUMP GRAPHICS",
};

export default function NewServicePage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-20 sm:py-24">
      <Link
        href="/admin/services"
        className="text-sm font-medium text-neutral-600 underline decoration-brand-gold underline-offset-4 hover:text-brand-black"
      >
        Back to services
      </Link>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-brand-black">
        New service
      </h1>
      <p className="mt-3 text-neutral-600">
        Only add services with real, final pricing. New services are visible
        publicly while marked active.
      </p>

      <div className="mt-8">
        <Suspense
          fallback={
            <p className="text-sm text-neutral-500">Checking your access…</p>
          }
        >
          <NewServiceContent />
        </Suspense>
      </div>
    </section>
  );
}

async function NewServiceContent() {
  try {
    await requirePermission(PERMISSIONS.SERVICES_MANAGE);
  } catch (error) {
    if (error instanceof AuthorizationError) {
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

    throw error;
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-bold text-brand-black">Service details</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Prices are entered in South African rand.
        </p>
      </CardHeader>
      <CardContent>
        <ServiceForm />
      </CardContent>
    </Card>
  );
}
