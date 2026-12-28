import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { AuthorizationError, requirePermission } from "@/lib/auth/require-role";
import { orderStatusBadgeVariant, orderStatusLabel } from "@/lib/orders/format";
import {
  mapOrderRow,
  type Order,
  type OrderRow,
} from "@/lib/orders/types";
import { PERMISSIONS } from "@/lib/permissions/permissions";
import { formatZar } from "@/lib/services/format";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Orders | JUMP GRAPHICS",
};

type AdminOrderListItem = Order & {
  customerName: string | null;
  customerEmail: string | null;
};

type OrdersLoadResult =
  | { ok: true; orders: AdminOrderListItem[] }
  | { ok: false; reason: "forbidden" | "error"; message?: string };

export default function AdminOrdersPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-20 sm:py-24">
      <Link
        href="/admin"
        className="text-sm font-medium text-neutral-600 underline decoration-brand-gold underline-offset-4 hover:text-brand-black"
      >
        Back to admin
      </Link>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-brand-black">
        Orders
      </h1>
      <p className="mt-3 text-neutral-600">
        Review customer orders and verify EFT proof of payment.
      </p>

      <div className="mt-8">
        <Suspense
          fallback={
            <p className="text-sm text-neutral-500">Loading orders…</p>
          }
        >
          <OrdersContent />
        </Suspense>
      </div>
    </section>
  );
}

async function loadOrders(): Promise<OrdersLoadResult> {
  try {
    await requirePermission(PERMISSIONS.ORDERS_MANAGE);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return { ok: false, reason: "forbidden" };
    }

    throw error;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, order_number, customer_id, service_id, service_name, unit_price_cents, quantity, total_cents, brief, deadline, revisions_included, status, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    return {
      ok: false,
      reason: "error",
      message: `Failed to load orders: ${error.message}`,
    };
  }

  const orders = ((data ?? []) as OrderRow[]).map(mapOrderRow);
  const customerIds = [...new Set(orders.map((order) => order.customerId))];
  const customers = new Map<
    string,
    { fullName: string | null; email: string | null }
  >();

  if (customerIds.length > 0) {
    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .in("id", customerIds);

    if (profileError) {
      return {
        ok: false,
        reason: "error",
        message: `Failed to load customer details: ${profileError.message}`,
      };
    }

    for (const row of (profileData ?? []) as Array<{
      id: string;
      full_name: string | null;
      email: string | null;
    }>) {
      customers.set(row.id, {
        fullName: row.full_name,
        email: row.email,
      });
    }
  }

  return {
    ok: true,
    orders: orders.map((order) => ({
      ...order,
      customerName: customers.get(order.customerId)?.fullName ?? null,
      customerEmail: customers.get(order.customerId)?.email ?? null,
    })),
  };
}

async function OrdersContent() {
  const result = await loadOrders();

  if (!result.ok) {
    if (result.reason === "forbidden") {
      return (
        <Alert variant="danger">
          <AlertTitle>Access denied</AlertTitle>
          <AlertDescription>
            Managing orders requires the <code>orders.manage</code> permission.
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <Alert variant="danger">
        <AlertTitle>Could not load orders</AlertTitle>
        <AlertDescription>{result.message}</AlertDescription>
      </Alert>
    );
  }

  if (result.orders.length === 0) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-brand-black">No orders yet</h2>
          <p className="mt-1 text-sm text-neutral-600">
            Customer orders will appear here once they are placed.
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
                  {order.serviceName} · Quantity {order.quantity} ·{" "}
                  <span className="font-semibold text-brand-black">
                    {formatZar(order.totalCents)}
                  </span>
                </p>
                <p className="mt-1 text-sm text-neutral-600">
                  {order.customerName ?? "Customer"}
                  {order.customerEmail ? ` (${order.customerEmail})` : ""}
                </p>
                <p className="mt-1 text-xs text-neutral-500">
                  Placed {formatDate(order.createdAt)}
                </p>
              </div>
              <Link
                href={`/admin/orders/${order.id}`}
                className="inline-flex h-9 shrink-0 items-center justify-center rounded-md border border-brand-black px-3 text-sm font-medium tracking-wide text-brand-black transition-colors hover:bg-brand-black hover:text-white"
              >
                View order
              </Link>
            </CardHeader>
          </Card>
        </li>
      ))}
    </ul>
  );
}
