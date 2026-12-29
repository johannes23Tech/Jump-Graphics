import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { DeliverableUploadForm } from "@/components/designer/deliverable-upload-form";
import { MarkDeliveredForm } from "@/components/designer/mark-delivered-form";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { AuthorizationError, requireRole } from "@/lib/auth/require-role";
import { ORDER_DELIVERABLE_BUCKET } from "@/lib/orders/deliverables";
import { orderStatusBadgeVariant, orderStatusLabel } from "@/lib/orders/format";
import { formatFileSize } from "@/lib/orders/fulfilment-format";
import {
  mapDeliverableRow,
  mapRevisionRow,
  type OrderDeliverable,
  type OrderDeliverableRow,
  type OrderRevision,
  type OrderRevisionRow,
} from "@/lib/orders/fulfilment-types";
import { uuidSchema } from "@/lib/orders/schemas";
import {
  mapOrderRow,
  type Order,
  type OrderRow,
} from "@/lib/orders/types";
import { formatRevisions } from "@/lib/services/format";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatDateTime, formatDateOnly } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Assigned order | JUMP GRAPHICS",
};

type DesignerOrderData = {
  order: Order;
  deliverables: OrderDeliverable[];
  deliverableUrls: Record<string, string>;
  revisions: OrderRevision[];
};

type DesignerOrderResult =
  | { ok: true; data: DesignerOrderData }
  | {
      ok: false;
      reason: "forbidden" | "not-found" | "error";
      message?: string;
    };

async function loadDesignerOrder(id: string): Promise<DesignerOrderResult> {
  try {
    await requireRole(["designer"]);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return { ok: false, reason: "forbidden" };
    }

    throw error;
  }

  const parsedId = uuidSchema.safeParse(id);

  if (!parsedId.success) {
    return { ok: false, reason: "not-found" };
  }

  const supabase = await createClient();
  const { data: orderData, error: orderError } = await supabase
    .from("orders")
    .select(
      "id, order_number, customer_id, service_id, service_name, unit_price_cents, quantity, total_cents, brief, deadline, revisions_included, status, created_at",
    )
    .eq("id", parsedId.data)
    .maybeSingle();

  if (orderError) {
    return {
      ok: false,
      reason: "error",
      message: `Failed to load order: ${orderError.message}`,
    };
  }

  if (!orderData) {
    return { ok: false, reason: "not-found" };
  }

  const order = mapOrderRow(orderData as OrderRow);

  const { data: deliverableData, error: deliverablesError } = await supabase
    .from("order_deliverables")
    .select(
      "id, order_id, uploaded_by, file_path, file_name, file_size, mime_type, note, created_at",
    )
    .eq("order_id", order.id)
    .order("created_at", { ascending: false });

  if (deliverablesError) {
    return {
      ok: false,
      reason: "error",
      message: `Failed to load deliverables: ${deliverablesError.message}`,
    };
  }

  const deliverables = ((deliverableData ?? []) as OrderDeliverableRow[]).map(
    mapDeliverableRow,
  );

  const signedEntries = await Promise.all(
    deliverables.map(async (deliverable) => {
      const { data: signed } = await supabase.storage
        .from(ORDER_DELIVERABLE_BUCKET)
        .createSignedUrl(deliverable.filePath, 300);
      return [deliverable.id, signed?.signedUrl ?? null] as const;
    }),
  );

  const deliverableUrls: Record<string, string> = {};

  for (const [deliverableId, url] of signedEntries) {
    if (url) {
      deliverableUrls[deliverableId] = url;
    }
  }

  const { data: revisionData, error: revisionsError } = await supabase
    .from("order_revisions")
    .select(
      "id, order_id, requested_by, message, resolved_at, resolved_by, created_at",
    )
    .eq("order_id", order.id)
    .order("created_at", { ascending: false });

  if (revisionsError) {
    return {
      ok: false,
      reason: "error",
      message: `Failed to load revisions: ${revisionsError.message}`,
    };
  }

  const revisions = ((revisionData ?? []) as OrderRevisionRow[]).map(
    mapRevisionRow,
  );

  return {
    ok: true,
    data: {
      order,
      deliverables,
      deliverableUrls,
      revisions,
    },
  };
}

function designerStatusMessage(status: Order["status"]): string {
  switch (status) {
    case "awaiting_payment":
      return "Payment has not been verified yet. Deliverables can be uploaded once payment is verified and the order is in progress.";
    case "in_progress":
      return "This order is in progress. Upload the deliverables below when they are ready, then mark the order as delivered.";
    case "delivered":
      return "This order is marked delivered and is waiting for the customer to accept it or request an included revision round.";
    case "completed":
      return "This order is complete.";
    case "cancelled":
      return "This order was cancelled.";
    default:
      return "";
  }
}

export default function DesignerOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ uploaded?: string }>;
}) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:py-20">
      <Link
        href="/designer"
        className="text-sm font-medium text-neutral-600 underline decoration-brand-gold underline-offset-4 hover:text-brand-black"
      >
        Back to designer workspace
      </Link>

      <div className="mt-8">
        <Suspense
          fallback={
            <p className="text-sm text-neutral-600">Loading assigned order…</p>
          }
        >
          <DesignerOrderContent params={params} searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}

async function DesignerOrderContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ uploaded?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const result = await loadDesignerOrder(id);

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

    if (result.reason === "not-found") {
      return (
        <Alert variant="warning">
          <AlertTitle>Order not found</AlertTitle>
          <AlertDescription>
            This order does not exist or is not assigned to you.
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <Alert variant="danger">
        <AlertTitle>Could not load this order</AlertTitle>
        <AlertDescription>{result.message}</AlertDescription>
      </Alert>
    );
  }

  const { order, deliverables, deliverableUrls, revisions } = result.data;

  return (
    <div className="space-y-8">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-4xl font-black tracking-tight text-brand-black">
            Order {order.orderNumber}
          </h1>
          <Badge variant={orderStatusBadgeVariant(order.status)}>
            {orderStatusLabel(order.status)}
          </Badge>
        </div>
        <p className="mt-3 text-neutral-600">
          Assigned work · Placed {formatDate(order.createdAt)}
        </p>
      </div>

      {query.uploaded ? (
        <Alert variant="success">
          <AlertDescription>Deliverable uploaded.</AlertDescription>
        </Alert>
      ) : null}

      {order.status === "awaiting_payment" ||
      order.status === "in_progress" ? (
        <Alert variant="info">
          <AlertDescription>{designerStatusMessage(order.status)}</AlertDescription>
        </Alert>
      ) : order.status === "cancelled" ? (
        <Alert variant="warning">
          <AlertDescription>{designerStatusMessage(order.status)}</AlertDescription>
        </Alert>
      ) : (
        <Alert variant="success">
          <AlertDescription>{designerStatusMessage(order.status)}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-brand-black">Order brief</h2>
        </CardHeader>
        <CardContent className="space-y-6">
          <dl className="grid gap-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-medium text-neutral-600">Service</dt>
              <dd className="mt-1 text-base text-brand-black">
                {order.serviceName}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-neutral-600">Quantity</dt>
              <dd className="mt-1 text-base text-brand-black">
                {order.quantity}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-neutral-600">Revisions</dt>
              <dd className="mt-1 text-base text-brand-black">
                {formatRevisions(order.revisionsIncluded)}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-neutral-600">
                Requested deadline
              </dt>
              <dd className="mt-1 text-base text-brand-black">
                {order.deadline ? formatDateOnly(order.deadline) : "Not set"}
              </dd>
            </div>
          </dl>

          <div>
            <h3 className="text-sm font-medium text-neutral-600">
              Project brief
            </h3>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm text-neutral-700">
              {order.brief}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-brand-black">
            Revision requests
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            {revisions.length} of {order.revisionsIncluded} included revision{" "}
            {order.revisionsIncluded === 1 ? "round" : "rounds"} used.
          </p>
        </CardHeader>
        <CardContent>
          {revisions.length === 0 ? (
            <p className="text-sm text-neutral-600">
              The customer has not requested any revisions.
            </p>
          ) : (
            <ul className="space-y-4">
              {revisions.map((revision) => (
                <li
                  key={revision.id}
                  className="rounded-md border border-neutral-200 p-4 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-brand-black">
                      Requested {formatDateTime(revision.createdAt)}
                    </span>
                    <Badge variant={revision.resolvedAt ? "success" : "warning"}>
                      {revision.resolvedAt ? "Resolved" : "Open"}
                    </Badge>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap break-words text-neutral-700">
                    {revision.message}
                  </p>
                  {revision.resolvedAt ? (
                    <p className="mt-2 text-xs text-neutral-600">
                      Resolved {formatDateTime(revision.resolvedAt)}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-brand-black">Deliverables</h2>
          <p className="mt-1 text-sm text-neutral-600">
            Files uploaded for this order are visible to the customer and
            administrators.
          </p>
        </CardHeader>
        <CardContent className="space-y-8">
          {deliverables.length === 0 ? (
            <p className="text-sm text-neutral-600">
              No deliverables have been uploaded yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {deliverables.map((deliverable) => (
                <li
                  key={deliverable.id}
                  className="rounded-md border border-neutral-200 p-4 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-brand-black">
                      {deliverable.fileName}
                    </span>
                    <span className="text-xs text-neutral-600">
                      {formatFileSize(deliverable.fileSize)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-neutral-600">
                    Uploaded {formatDateTime(deliverable.createdAt)}
                  </p>
                  {deliverable.note ? (
                    <p className="mt-2 whitespace-pre-wrap break-words text-neutral-700">
                      {deliverable.note}
                    </p>
                  ) : null}
                  {deliverableUrls[deliverable.id] ? (
                    <a
                      href={deliverableUrls[deliverable.id]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block font-medium text-brand-black underline decoration-brand-gold underline-offset-4 hover:text-brand-gold-dark"
                    >
                      View deliverable
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          )}

          {order.status === "in_progress" ? (
            <div className="border-t border-neutral-200 pt-6">
              <h3 className="text-lg font-bold text-brand-black">
                Upload deliverable
              </h3>
              <p className="mt-1 text-sm text-neutral-600">
                Upload the latest file, then mark the order as delivered when it
                is ready for customer review.
              </p>
              <div className="mt-4">
                <DeliverableUploadForm orderId={order.id} />
              </div>
            </div>
          ) : null}

          {order.status === "in_progress" ? (
            <div className="border-t border-neutral-200 pt-6">
              <h3 className="text-lg font-bold text-brand-black">
                Ready for customer review?
              </h3>
              <p className="mt-1 text-sm text-neutral-600">
                Marking the order as delivered resolves any open revision
                request. The customer can then accept the delivery or request an
                included revision round.
              </p>
              {deliverables.length === 0 ? (
                <p className="mt-3 text-sm text-neutral-600">
                  Upload at least one deliverable before marking the order as
                  delivered.
                </p>
              ) : (
                <div className="mt-4">
                  <MarkDeliveredForm orderId={order.id} />
                </div>
              )}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
