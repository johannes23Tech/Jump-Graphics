import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { AuthorizationError, requirePermission } from "@/lib/auth/require-role";
import { PERMISSIONS } from "@/lib/permissions/permissions";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Audit log | JUMP GRAPHICS",
};

const PAGE_SIZE = 50;

type AuditLogEntry = {
  id: number;
  actorUserId: string | null;
  actorLabel: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
};

type AuditRow = {
  id: number;
  actor_user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
};

type AuditLoadResult =
  | { ok: true; entries: AuditLogEntry[]; hasMore: boolean; page: number }
  | { ok: false; reason: "forbidden" | "error"; message?: string };

export default function AdminAuditPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:py-20">
      <Link
        href="/admin"
        className="text-sm font-medium text-neutral-600 underline decoration-brand-gold underline-offset-4 hover:text-brand-black"
      >
        Back to admin
      </Link>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-brand-black">
        Audit log
      </h1>
      <p className="mt-3 max-w-2xl text-neutral-600">
        A read-only record of key administrative and order events. Entries can
        be appended by signed-in users but cannot be edited or deleted through
        the app.
      </p>

      <div className="mt-8">
        <Suspense
          fallback={
            <p className="text-sm text-neutral-600">Loading audit entries…</p>
          }
        >
          <AuditContent searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}

async function loadAuditEntries(page: number): Promise<AuditLoadResult> {
  try {
    await requirePermission(PERMISSIONS.AUDIT_READ);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return { ok: false, reason: "forbidden" };
    }

    throw error;
  }

  const supabase = await createClient();
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE;

  const { data, error } = await supabase
    .from("audit_logs")
    .select(
      "id, actor_user_id, action, entity_type, entity_id, metadata, created_at",
    )
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, to);

  if (error) {
    return {
      ok: false,
      reason: "error",
      message: `Failed to load audit entries: ${error.message}`,
    };
  }

  const rows = (data ?? []) as AuditRow[];
  const hasMore = rows.length > PAGE_SIZE;
  const pageRows = rows.slice(0, PAGE_SIZE);
  const actorIds = [
    ...new Set(
      pageRows
        .map((row) => row.actor_user_id)
        .filter((id): id is string => Boolean(id)),
    ),
  ];

  const actorLabels = new Map<string, string>();

  if (actorIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .in("id", actorIds);

    for (const profile of (profiles ?? []) as Array<{
      id: string;
      full_name: string | null;
      email: string | null;
    }>) {
      const label =
        profile.full_name && profile.email
          ? `${profile.full_name} (${profile.email})`
          : (profile.full_name ?? profile.email ?? profile.id);
      actorLabels.set(profile.id, label);
    }
  }

  const entries: AuditLogEntry[] = pageRows.map((row) => ({
    id: row.id,
    actorUserId: row.actor_user_id,
    actorLabel: row.actor_user_id
      ? (actorLabels.get(row.actor_user_id) ?? row.actor_user_id)
      : null,
    action: row.action,
    entityType: row.entity_type,
    entityId: row.entity_id,
    metadata:
      row.metadata && typeof row.metadata === "object" ? row.metadata : {},
    createdAt: row.created_at,
  }));

  return { ok: true, entries, hasMore, page };
}

function formatMetadata(metadata: Record<string, unknown>): string {
  const entries = Object.entries(metadata);

  if (entries.length === 0) {
    return "—";
  }

  return entries
    .map(([key, value]) => {
      const rendered =
        typeof value === "string" ||
        typeof value === "number" ||
        typeof value === "boolean"
          ? String(value)
          : JSON.stringify(value);
      return `${key}: ${rendered}`;
    })
    .join(" · ");
}

async function AuditContent({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const query = await searchParams;
  const parsedPage = Number.parseInt(query.page ?? "1", 10);
  const page =
    Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const result = await loadAuditEntries(page);

  if (!result.ok) {
    if (result.reason === "forbidden") {
      return (
        <Alert variant="danger">
          <AlertTitle>Access denied</AlertTitle>
          <AlertDescription>
            Viewing the audit log requires the <code>audit.read</code>{" "}
            permission.
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <Alert variant="danger">
        <AlertTitle>Could not load the audit log</AlertTitle>
        <AlertDescription>{result.message}</AlertDescription>
      </Alert>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-bold text-brand-black">Recent events</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Page {result.page}. Showing {result.entries.length} entr
          {result.entries.length === 1 ? "y" : "ies"}.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {result.entries.length === 0 ? (
          <p className="text-sm text-neutral-600">
            No audit events have been recorded yet.
          </p>
        ) : (
          <ul className="divide-y divide-neutral-200">
            {result.entries.map((entry) => (
              <li key={entry.id} className="py-4 text-sm first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="neutral">{entry.action}</Badge>
                  <span className="text-xs text-neutral-600">
                    {formatDateTime(entry.createdAt)}
                  </span>
                </div>
                <p className="mt-2 text-neutral-700">
                  <span className="font-semibold text-brand-black">Actor: </span>
                  {entry.actorLabel ?? "System / deleted account"}
                </p>
                <p className="mt-1 break-all text-neutral-700">
                  <span className="font-semibold text-brand-black">Target: </span>
                  {entry.entityType}
                  {entry.entityId ? ` · ${entry.entityId}` : ""}
                </p>
                <p className="mt-1 break-words text-xs text-neutral-600">
                  {formatMetadata(entry.metadata)}
                </p>
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center justify-between gap-3 border-t border-neutral-200 pt-4">
          {result.page > 1 ? (
            <Link
              href={`/admin/audit?page=${result.page - 1}`}
              className={buttonClasses("outline", "sm")}
            >
              Newer entries
            </Link>
          ) : (
            <span />
          )}
          {result.hasMore ? (
            <Link
              href={`/admin/audit?page=${result.page + 1}`}
              className={buttonClasses("outline", "sm")}
            >
              Older entries
            </Link>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
