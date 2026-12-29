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
import { requireUser } from "@/lib/auth/require-user";
import { orderStatusBadgeVariant, orderStatusLabel } from "@/lib/orders/format";
import { mapOrderRow, type Order, type OrderRow } from "@/lib/orders/types";
import { formatZar } from "@/lib/services/format";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "My orders | JUMP GRAPHICS",
};

export default function AccountOrdersPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:py-20">
      <Link
        href="/account"
        className="text-sm font-medium text-neutral-600 underline decoration-brand-gold underline-offset-4 hover:text-brand-black"
      >
        Back to account
      </Link>
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-gold-dark">
            Client portal
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-brand-black sm:text-5xl">
            My orders
          </h1>
          <p className="mt-3 text-base leading-relaxed text-neutral-600">
            Track your design orders and payment status.
          </p>
        </div>
        <Link href="/services" className={buttonClasses("gold", "md")}>
          Start a new order
        </Link>
      </div>

      <div className="mt-8">
        <Suspense
          fallback={
            <p className="text-sm text-neutral-600">Loading your orders…</p>
          }
        >
          <OrdersContent />
        </Suspense>
      </div>
    </section>
  );
}

async function OrdersContent() {
  const user = await requireUser();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, order_number, customer_id, service_id, service_name, unit_price_cents, quantity, total_cents, brief, deadline, revisions_included, status, created_at",
    )
    .eq("customer_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <Alert variant="danger">
        <AlertTitle>Could not load your orders</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    );
  }

  const orders: Order[] = ((data ?? []) as OrderRow[]).map(mapOrderRow);

  if (orders.length === 0) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-brand-black">No orders yet</h2>
          <p className="mt-1 text-sm text-neutral-600">
            Choose a service from the rate card to place your first order.
          </p>
          <div className="mt-4">
            <Link href="/services" className={buttonClasses("gold", "md")}>
              Browse services
            </Link>
          </div>
        </CardHeader>
      </Card>
    );
  }

  return (
    <ul className="space-y-4">
      {orders.map((order) => (
        <li key={order.id}>
          <Card>
            <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-brand-black">
                    {order.serviceName}
                  </h2>
                  <Badge variant={orderStatusBadgeVariant(order.status)}>
                    {orderStatusLabel(order.status)}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-neutral-600">
                  {order.orderNumber} · Placed {formatDate(order.createdAt)}
                </p>
                <p className="mt-2 text-sm text-neutral-700">
                  Quantity {order.quantity} · Total{" "}
                  <span className="font-semibold text-brand-black">
                    {formatZar(order.totalCents)}
                  </span>
                </p>
              </div>
              <Link
                href={`/account/orders/${order.id}`}
                className={buttonClasses("outline", "sm")}
              >
                View order details
              </Link>
            </CardHeader>
          </Card>
        </li>
      ))}
    </ul>
  );
}
