import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import type { User } from "@supabase/supabase-js";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { AuthorizationError, requireRole } from "@/lib/auth/require-role";
import { PERMISSIONS, type Permission } from "@/lib/permissions/permissions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin | JUMP GRAPHICS",
};

export default function AdminPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-20 sm:py-24">
      <h1 className="text-4xl font-black tracking-tight text-brand-black">
        Admin
      </h1>
      <div className="mt-8">
        <Suspense
          fallback={
            <p className="text-sm text-neutral-500">Checking your access…</p>
          }
        >
          <AdminContent />
        </Suspense>
      </div>
    </section>
  );
}

async function getAdminUser(): Promise<User | null> {
  try {
    return await requireRole(["admin", "owner"]);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return null;
    }

    throw error;
  }
}

async function can(permission: Permission): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("current_user_has_permission", {
    permission_code: permission,
  });

  return !error && data === true;
}

async function AdminContent() {
  const user = await getAdminUser();

  if (!user) {
    return (
      <Alert variant="danger">
        <AlertTitle>Access denied</AlertTitle>
        <AlertDescription>
          This area is restricted to administrators and the owner.
        </AlertDescription>
      </Alert>
    );
  }

  const [
    canManageServices,
    canManageOrders,
    canEditSettings,
    canManageDesigners,
    canReadAudit,
  ] = await Promise.all([
    can(PERMISSIONS.SERVICES_MANAGE),
    can(PERMISSIONS.ORDERS_MANAGE),
    can(PERMISSIONS.SETTINGS_MANAGE),
    can(PERMISSIONS.DESIGNERS_MANAGE),
    can(PERMISSIONS.AUDIT_READ),
  ]);

  const toolLinkClasses =
    "inline-flex h-11 items-center justify-center rounded-md bg-brand-gold px-5 text-sm font-bold tracking-wide text-brand-black transition-colors hover:bg-brand-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2";

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-bold text-brand-black">
          Admin access granted
        </h2>
        <p className="mt-1 text-sm text-neutral-600">
          Signed in as {user.email ?? "an administrator"}.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-neutral-700">
          Manage orders and payment verification, assign designers, grant the
          designer role, edit the service catalogue and business settings, and
          review the audit log from here.
        </p>
        <div className="flex flex-wrap gap-3">
          {canManageOrders ? (
            <Link href="/admin/orders" className={toolLinkClasses}>
              Orders
            </Link>
          ) : null}
          {canManageDesigners ? (
            <Link href="/admin/designers" className={toolLinkClasses}>
              Designers
            </Link>
          ) : null}
          {canManageServices ? (
            <Link href="/admin/services" className={toolLinkClasses}>
              Services
            </Link>
          ) : null}
          {canManageOrders ? (
            <Link href="/admin/messages" className={toolLinkClasses}>
              Messages
            </Link>
          ) : null}
          {canEditSettings ? (
            <Link href="/admin/settings" className={toolLinkClasses}>
              Business settings
            </Link>
          ) : null}
          {canReadAudit ? (
            <Link href="/admin/audit" className={toolLinkClasses}>
              Audit log
            </Link>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
