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
import { Card, CardHeader } from "@/components/ui/card";
import { AuthorizationError, requireRole } from "@/lib/auth/require-role";
import { orderStatusBadgeVariant, orderStatusLabel } from "@/lib/orders/format";
import {
  mapOrderRow,
  type Order,
  type OrderRow,
} from "@/lib/orders/types";
import { formatRevisions } from "@/lib/services/format";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatDateOnly } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Designer workspace | JUMP GRAPHICS",
};

type DesignerOrdersResult =
  | { ok: true; orders: Order[] }
  | { ok: false; reason: "forbidden" | "error"; message?: string };

export default function DesignerPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:py-20">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold-dark">
            Production
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-brand-black sm:text-5xl">
            Designer workspace
          </h1>
          <p className="mt-3 text-base leading-relaxed text-neutral-600">
            Only orders explicitly assigned to you appear here.
          </p>
        </div>
        <Link
          href="/account"
          className={buttonClasses("outline", "sm")}
        >
          Back to account
        </Link>
      </div>

      <div className="mt-8">
        <Suspense
          fallback={
            <p className="text-sm text-neutral-600">Loading assigned orders…</p>
          }
        >
          <DesignerOrdersContent />
        </Suspense>
      </div>
    </section>
  );
}

async function loadDesignerOrders(): Promise<DesignerOrdersResult> {
  let designerId: string;

  try {
    const user = await requireRole(["designer"]);
    designerId = user.id;
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return { ok: false, reason: "forbidden" };
    }

    throw error;
  }

  const supabase = await createClient();

  const { data: assignmentData, error: assignmentError } = await supabase
    .from("order_assignments")
    .select("order_id")
    .eq("designer_id", designerId);

  if (assignmentError) {
    return {
      ok: false,
      reason: "error",
      message: `Failed to load assignments: ${assignmentError.message}`,
    };
  }

  const orderIds = [
    ...new Set(
      ((assignmentData ?? []) as Array<{ order_id: string }>).map(
        (row) => row.order_id,
      ),
    ),
  ];

  if (orderIds.length === 0) {
    return { ok: true, orders: [] };
  }

  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, order_number, customer_id, service_id, service_name, unit_price_cents, quantity, total_cents, brief, deadline, revisions_included, status, created_at",
    )
    .in("id", orderIds)
    .order("created_at", { ascending: false });

  if (error) {
    return {
      ok: false,
      reason: "error",
      message: `Failed to load orders: ${error.message}`,
    };
  }

  return {
    ok: true,
    orders: ((data ?? []) as OrderRow[]).map(mapOrderRow),
  };
}

async function DesignerOrdersContent() {
  const result = await loadDesignerOrders();

  if (!result.ok) {
    if (result.reason === "forbidden") {
      return (
        <Alert variant="danger">
          <AlertTitle>Access denied</AlertTitle>
          <AlertDescription>
            The designer workspace is only available to users with the{" "}
            <code>designer</code> role.
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <Alert variant="danger">
        <AlertTitle>Could not load your assignments</AlertTitle>
        <AlertDescription>{result.message}</AlertDescription>
      </Alert>
    );
  }

  if (result.orders.length === 0) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-brand-black">
            No orders assigned yet
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            When an administrator assigns work to you, it will appear here.
          </p>
        </CardHeader>
      </Card>
    );
  }

  return (
    <ul className="space-y-4">
      {result.orders.map((order) => (
        <li key={order.id}>
          <Card>
            <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-brand-black">
                    {order.orderNumber}
                  </h2>
                  <Badge variant={orderStatusBadgeVariant(order.status)}>
                    {orderStatusLabel(order.status)}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-neutral-700">
                  {order.serviceName} · Quantity {order.quantity}
                </p>
                <p className="mt-1 text-xs text-neutral-600">
                  Placed {formatDate(order.createdAt)} · Deadline{" "}
                  {order.deadline ? formatDateOnly(order.deadline) : "not set"}{" "}
                  · {formatRevisions(order.revisionsIncluded)}
                </p>
              </div>
              <Link
                href={`/designer/orders/${order.id}`}
                className={buttonClasses("outline", "sm")}
              >
                Open order
              </Link>
            </CardHeader>
          </Card>
        </li>
      ))}
    </ul>
  );
}
