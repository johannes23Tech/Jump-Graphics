import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import {
  GrantDesignerRoleButton,
  RevokeDesignerRoleButton,
} from "@/components/admin/designer-role-form";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { AuthorizationError, requirePermission } from "@/lib/auth/require-role";
import { PERMISSIONS } from "@/lib/permissions/permissions";
import { getAdminClient } from "@/lib/supabase/admin";
import { formatDate } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Designers | JUMP GRAPHICS",
};

type DesignerAccount = {
  id: string;
  fullName: string | null;
  email: string | null;
  createdAt: string;
  roleCodes: string[];
};

type DesignersLoadResult =
  | { ok: true; accounts: DesignerAccount[] }
  | { ok: false; reason: "forbidden" | "error"; message?: string };

export default function AdminDesignersPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:py-20">
      <Link
        href="/admin"
        className="text-sm font-medium text-neutral-600 underline decoration-brand-gold underline-offset-4 hover:text-brand-black"
      >
        Back to admin
      </Link>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-brand-black">
        Designers
      </h1>
      <p className="mt-3 max-w-2xl text-neutral-600">
        Grant the designer role to registered accounts so they can access only
        the orders assigned to them in the designer workspace. New accounts
        register through the public registration page as customers.
      </p>

      <div className="mt-8">
        <Suspense
          fallback={
            <p className="text-sm text-neutral-600">Loading accounts…</p>
          }
        >
          <DesignersContent />
        </Suspense>
      </div>
    </section>
  );
}

async function loadDesignerAccounts(): Promise<DesignersLoadResult> {
  try {
    await requirePermission(PERMISSIONS.DESIGNERS_MANAGE);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return { ok: false, reason: "forbidden" };
    }

    throw error;
  }

  // Role membership across users requires the server-only admin client after
  // the explicit permission check above.
  const admin = getAdminClient();

  const { data: profileData, error: profileError } = await admin
    .from("profiles")
    .select("id, full_name, email, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  if (profileError) {
    return {
      ok: false,
      reason: "error",
      message: `Failed to load accounts: ${profileError.message}`,
    };
  }

  const { data: roleData, error: roleError } = await admin
    .from("roles")
    .select("id, code")
    .order("id", { ascending: true });

  if (roleError) {
    return {
      ok: false,
      reason: "error",
      message: `Failed to load roles: ${roleError.message}`,
    };
  }

  const roleCodeById = new Map<number, string>();

  for (const row of (roleData ?? []) as Array<{ id: number; code: string }>) {
    roleCodeById.set(row.id, row.code);
  }

  const { data: userRoleData, error: userRoleError } = await admin
    .from("user_roles")
    .select("user_id, role_id");

  if (userRoleError) {
    return {
      ok: false,
      reason: "error",
      message: `Failed to load role assignments: ${userRoleError.message}`,
    };
  }

  const rolesByUser = new Map<string, number[]>();

  for (const row of (userRoleData ?? []) as Array<{
    user_id: string;
    role_id: number;
  }>) {
    const current = rolesByUser.get(row.user_id) ?? [];
    current.push(row.role_id);
    rolesByUser.set(row.user_id, current);
  }

  const accounts: DesignerAccount[] = (
    (profileData ?? []) as Array<{
      id: string;
      full_name: string | null;
      email: string | null;
      created_at: string;
    }>
  ).map((profile) => ({
    id: profile.id,
    fullName: profile.full_name,
    email: profile.email,
    createdAt: profile.created_at,
    roleCodes: (rolesByUser.get(profile.id) ?? [])
      .sort((a, b) => a - b)
      .map((roleId) => roleCodeById.get(roleId))
      .filter((code): code is string => Boolean(code)),
  }));

  return { ok: true, accounts };
}

async function DesignersContent() {
  const result = await loadDesignerAccounts();

  if (!result.ok) {
    if (result.reason === "forbidden") {
      return (
        <Alert variant="danger">
          <AlertTitle>Access denied</AlertTitle>
          <AlertDescription>
            Managing designers requires the <code>designers.manage</code>{" "}
            permission.
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <Alert variant="danger">
        <AlertTitle>Could not load accounts</AlertTitle>
        <AlertDescription>{result.message}</AlertDescription>
      </Alert>
    );
  }

  if (result.accounts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-brand-black">
            No accounts yet
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Registered accounts will appear here.
          </p>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-bold text-brand-black">Accounts</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Showing the latest {result.accounts.length} registered account
          {result.accounts.length === 1 ? "" : "s"}.
        </p>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {result.accounts.map((account) => {
            const isDesigner = account.roleCodes.includes("designer");

            return (
              <li
                key={account.id}
                className="flex flex-col gap-3 rounded-md border border-neutral-200 p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 text-sm">
                  <p className="font-semibold text-brand-black">
                    {account.fullName ?? "Unnamed account"}
                  </p>
                  {account.email ? (
                    <p className="text-neutral-600">{account.email}</p>
                  ) : null}
                  <p className="mt-1 text-xs text-neutral-600">
                    Registered {formatDate(account.createdAt)}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {account.roleCodes.map((code) => (
                      <Badge
                        key={code}
                        variant={code === "designer" ? "gold" : "neutral"}
                      >
                        {code}
                      </Badge>
                    ))}
                  </div>
                </div>
                {isDesigner ? (
                  <RevokeDesignerRoleButton userId={account.id} />
                ) : (
                  <GrantDesignerRoleButton userId={account.id} />
                )}
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
