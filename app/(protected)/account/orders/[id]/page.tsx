import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AcceptDeliveryForm } from "@/components/orders/accept-delivery-form";
import { PaymentProofForm } from "@/components/orders/payment-proof-form";
import { RevisionRequestForm } from "@/components/orders/revision-request-form";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/require-user";
import { ORDER_DELIVERABLE_BUCKET } from "@/lib/orders/deliverables";
import { orderStatusBadgeVariant, orderStatusLabel } from "@/lib/orders/format";
import {
  formatFileSize,
  remainingRevisionRounds,
} from "@/lib/orders/fulfilment-format";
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
  type OrderStatus,
} from "@/lib/orders/types";
import {
  paymentStatusBadgeVariant,
  paymentStatusLabel,
} from "@/lib/payments/format";
import { getEftDetails } from "@/lib/payments/get-eft-details";
import {
  hasEftDetails,
  mapPaymentRow,
  type EftDetails,
  type Payment,
  type PaymentRow,
} from "@/lib/payments/types";
import { formatRevisions, formatZar } from "@/lib/services/format";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatDateTime, formatDateOnly } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Order details | JUMP GRAPHICS",
};

export default function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string; payment?: string }>;
}) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:py-20">
      <Link
        href="/account/orders"
        className="text-sm font-medium text-neutral-600 underline decoration-brand-gold underline-offset-4 hover:text-brand-black"
      >
        Back to my orders
      </Link>

      <div className="mt-8">
        <Suspense
          fallback={
            <p className="text-sm text-neutral-600">Loading your order…</p>
          }
        >
          <OrderDetailContent params={params} searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}

type LoadedOrder = {
  order: Order;
  payments: Payment[];
  proofUrls: Record<string, string>;
  deliverables: OrderDeliverable[];
  deliverableUrls: Record<string, string>;
  revisions: OrderRevision[];
  eftDetails: EftDetails | null;
  paymentsError: string | null;
  deliverablesError: string | null;
  revisionsError: string | null;
};

async function loadOrder(
  id: string,
  userId: string,
): Promise<{ ok: true; data: LoadedOrder } | { ok: false; message: string }> {
  const supabase = await createClient();

  const { data: orderData, error: orderError } = await supabase
    .from("orders")
    .select(
      "id, order_number, customer_id, service_id, service_name, unit_price_cents, quantity, total_cents, brief, deadline, revisions_included, status, created_at",
    )
    .eq("id", id)
    .eq("customer_id", userId)
    .maybeSingle();

  if (orderError) {
    return { ok: false, message: orderError.message };
  }

  if (!orderData) {
    return { ok: false, message: "not-found" };
  }

  const order = mapOrderRow(orderData as OrderRow);

  const { data: paymentData, error: paymentsError } = await supabase
    .from("payments")
    .select(
      "id, order_id, submitted_by, amount_cents, method, reference, proof_path, status, review_note, reviewed_at, created_at",
    )
    .eq("order_id", order.id)
    .order("created_at", { ascending: false });

  const payments = ((paymentData ?? []) as PaymentRow[]).map(mapPaymentRow);

  const proofEntries = await Promise.all(
    payments.map(async (payment) => {
      const { data: signed } = await supabase.storage
        .from("payment-proofs")
        .createSignedUrl(payment.proofPath, 300);
      return [payment.id, signed?.signedUrl ?? null] as const;
    }),
  );

  const proofUrls: Record<string, string> = {};

  for (const [paymentId, url] of proofEntries) {
    if (url) {
      proofUrls[paymentId] = url;
    }
  }

  const { data: deliverableData, error: deliverablesError } = await supabase
    .from("order_deliverables")
    .select(
      "id, order_id, uploaded_by, file_path, file_name, file_size, mime_type, note, created_at",
    )
    .eq("order_id", order.id)
    .order("created_at", { ascending: false });

  const deliverables = ((deliverableData ?? []) as OrderDeliverableRow[]).map(
    mapDeliverableRow,
  );

  const deliverableEntries = await Promise.all(
    deliverables.map(async (deliverable) => {
      const { data: signed } = await supabase.storage
        .from(ORDER_DELIVERABLE_BUCKET)
        .createSignedUrl(deliverable.filePath, 300);
      return [deliverable.id, signed?.signedUrl ?? null] as const;
    }),
  );

  const deliverableUrls: Record<string, string> = {};

  for (const [deliverableId, url] of deliverableEntries) {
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

  const revisions = ((revisionData ?? []) as OrderRevisionRow[]).map(
    mapRevisionRow,
  );

  const eftDetails =
    order.status === "awaiting_payment" ? await getEftDetails() : null;

  return {
    ok: true,
    data: {
      order,
      payments,
      proofUrls,
      deliverables,
      deliverableUrls,
      revisions,
      eftDetails,
      paymentsError: paymentsError ? paymentsError.message : null,
      deliverablesError: deliverablesError ? deliverablesError.message : null,
      revisionsError: revisionsError ? revisionsError.message : null,
    },
  };
}

function orderStatusMessage(
  status: OrderStatus,
  revisionCount: number,
): string {
  switch (status) {
    case "in_progress":
      return revisionCount > 0
        ? "Your revision request is being worked on by our design team."
        : "Your payment has been verified and your order is in progress.";
    case "delivered":
      return "Your order has been delivered.";
    case "completed":
      return "This order is complete.";
    case "cancelled":
      return "This order was cancelled.";
    default:
      return "Your payment has been verified.";
  }
}

async function OrderDetailContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string; payment?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;

  const parsedId = uuidSchema.safeParse(id);

  if (!parsedId.success) {
    return (
      <Alert variant="warning">
        <AlertTitle>Order not found</AlertTitle>
        <AlertDescription>
          This order does not exist or you do not have access to it.
        </AlertDescription>
      </Alert>
    );
  }

  const result = await loadOrder(parsedId.data, user.id);

  if (!result.ok) {
    if (result.message === "not-found") {
      return (
        <Alert variant="warning">
          <AlertTitle>Order not found</AlertTitle>
          <AlertDescription>
            This order does not exist or you do not have access to it.
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <Alert variant="danger">
        <AlertTitle>Could not load your order</AlertTitle>
        <AlertDescription>{result.message}</AlertDescription>
      </Alert>
    );
  }

  const {
    order,
    payments,
    proofUrls,
    deliverables,
    deliverableUrls,
    revisions,
    eftDetails,
    paymentsError,
    deliverablesError,
    revisionsError,
  } = result.data;
  const submittedPayment = payments.find(
    (payment) => payment.status === "submitted",
  );
  const canSubmitProof = order.status === "awaiting_payment" && !submittedPayment;
  const showEftDetails = Boolean(eftDetails && hasEftDetails(eftDetails));
  const remainingRounds = remainingRevisionRounds(
    order.revisionsIncluded,
    revisions.length,
  );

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
          Placed {formatDate(order.createdAt)} · Total{" "}
          <span className="font-semibold text-brand-black">
            {formatZar(order.totalCents)}
          </span>
        </p>
      </div>

      {query.created ? (
        <Alert variant="success">
          <AlertDescription>
            Order created. Complete your EFT payment and submit proof of payment
            below.
          </AlertDescription>
        </Alert>
      ) : null}

      {query.payment ? (
        <Alert variant="success">
          <AlertDescription>
            Proof of payment submitted. We will verify it and update your order.
          </AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-brand-black">
            Order summary
          </h2>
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
              <dt className="font-medium text-neutral-600">Unit price</dt>
              <dd className="mt-1 text-base text-brand-black">
                {formatZar(order.unitPriceCents)}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-neutral-600">Total</dt>
              <dd className="mt-1 text-base font-bold text-brand-black">
                {formatZar(order.totalCents)}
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
            Delivery &amp; revisions
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Deliverables appear here once our design team uploads them.
            Revisions are limited to the rounds included with this order.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {deliverablesError ? (
            <Alert variant="danger">
              <AlertDescription>
                Could not load deliverables: {deliverablesError}
              </AlertDescription>
            </Alert>
          ) : null}

          {revisionsError ? (
            <Alert variant="danger">
              <AlertDescription>
                Could not load revision requests: {revisionsError}
              </AlertDescription>
            </Alert>
          ) : null}

          <div>
            <h3 className="text-lg font-bold text-brand-black">Deliverables</h3>
            {deliverables.length === 0 ? (
              <p className="mt-2 text-sm text-neutral-600">
                No deliverables have been uploaded yet.
              </p>
            ) : (
              <ul className="mt-3 space-y-3">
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
          </div>

          <div className="border-t border-neutral-200 pt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-bold text-brand-black">
                Revision rounds
              </h3>
              <span className="text-xs text-neutral-600">
                {revisions.length} of {order.revisionsIncluded} used ·{" "}
                {remainingRounds} remaining
              </span>
            </div>

            {order.revisionsIncluded === 0 ? (
              <p className="mt-2 text-sm text-neutral-600">
                This order does not include revision rounds.
              </p>
            ) : revisions.length === 0 ? (
              <p className="mt-2 text-sm text-neutral-600">
                No revisions have been requested.
              </p>
            ) : (
              <ul className="mt-3 space-y-3">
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

            {order.status === "delivered" ? (
              <div className="mt-6 space-y-6">
                <div className="border-t border-neutral-200 pt-5">
                  <h4 className="font-semibold text-brand-black">
                    Happy with the delivery?
                  </h4>
                  <p className="mt-1 text-sm text-neutral-600">
                    Accept the delivery to complete this order.
                  </p>
                  <div className="mt-3">
                    <AcceptDeliveryForm orderId={order.id} />
                  </div>
                </div>

                <div className="border-t border-neutral-200 pt-5">
                  <h4 className="font-semibold text-brand-black">
                    Need changes?
                  </h4>
                  {remainingRounds > 0 ? (
                    <>
                      <p className="mt-1 text-sm text-neutral-600">
                        Each revision request uses one revision round. You have{" "}
                        {remainingRounds} remaining.
                      </p>
                      <div className="mt-3">
                        <RevisionRequestForm orderId={order.id} />
                      </div>
                    </>
                  ) : (
                    <Alert variant="info">
                      <AlertDescription>
                        All included revision rounds for this order have been
                        used. If something still needs attention, please{" "}
                        <Link
                          href="/contact"
                          className="font-medium underline underline-offset-4"
                        >
                          contact us
                        </Link>
                        .
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-brand-black">Payment</h2>
          <p className="mt-1 text-sm text-neutral-600">
            EFT is our payment method. Proof of payment is verified by our team
            before work begins.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {order.status === "awaiting_payment" ? (
            <>
              {submittedPayment ? (
                <Alert variant="info">
                  <AlertTitle>Proof of payment awaiting verification</AlertTitle>
                  <AlertDescription>
                    We received your proof of payment on{" "}
                    {formatDateTime(submittedPayment.createdAt)}. We will verify
                    it and update your order.
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-brand-black">
                    Pay by EFT
                  </h3>
                  <p className="text-sm text-neutral-700">
                    Pay{" "}
                    <span className="font-semibold text-brand-black">
                      {formatZar(order.totalCents)}
                    </span>{" "}
                    using{" "}
                    <span className="font-semibold text-brand-black">
                      {order.orderNumber}
                    </span>{" "}
                    as your payment reference.
                  </p>

                  {showEftDetails && eftDetails ? (
                    <dl className="grid gap-3 rounded-md border border-neutral-200 bg-brand-surface p-4 text-sm sm:grid-cols-2">
                      {eftDetails.bankName ? (
                        <div>
                          <dt className="font-medium text-neutral-600">Bank</dt>
                          <dd className="mt-0.5 text-brand-black">
                            {eftDetails.bankName}
                          </dd>
                        </div>
                      ) : null}
                      {eftDetails.accountName ? (
                        <div>
                          <dt className="font-medium text-neutral-600">
                            Account name
                          </dt>
                          <dd className="mt-0.5 text-brand-black">
                            {eftDetails.accountName}
                          </dd>
                        </div>
                      ) : null}
                      {eftDetails.accountNumber ? (
                        <div>
                          <dt className="font-medium text-neutral-600">
                            Account number
                          </dt>
                          <dd className="mt-0.5 text-brand-black">
                            {eftDetails.accountNumber}
                          </dd>
                        </div>
                      ) : null}
                      {eftDetails.branchCode ? (
                        <div>
                          <dt className="font-medium text-neutral-600">
                            Branch code
                          </dt>
                          <dd className="mt-0.5 text-brand-black">
                            {eftDetails.branchCode}
                          </dd>
                        </div>
                      ) : null}
                    </dl>
                  ) : (
                    <Alert variant="info">
                      <AlertDescription>
                        EFT banking details are not shown here yet. Please{" "}
                        <Link
                          href="/contact"
                          className="font-medium underline underline-offset-4"
                        >
                          contact us
                        </Link>{" "}
                        to request them, and use {order.orderNumber} as your
                        payment reference.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              )}
            </>
          ) : (
            <Alert variant="success">
              <AlertDescription>
                {orderStatusMessage(order.status, revisions.length)}
              </AlertDescription>
            </Alert>
          )}

          {paymentsError ? (
            <Alert variant="danger">
              <AlertDescription>
                Could not load payment history: {paymentsError}
              </AlertDescription>
            </Alert>
          ) : null}

          {payments.length > 0 ? (
            <div>
              <h3 className="text-lg font-bold text-brand-black">
                Payment submissions
              </h3>
              <ul className="mt-3 space-y-3">
                {payments.map((payment) => (
                  <li
                    key={payment.id}
                    className="rounded-md border border-neutral-200 p-4 text-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-brand-black">
                        {formatZar(payment.amountCents)}
                      </span>
                      <Badge variant={paymentStatusBadgeVariant(payment.status)}>
                        {paymentStatusLabel(payment.status)}
                      </Badge>
                    </div>
                    <p className="mt-2 text-neutral-600">
                      Reference: {payment.reference} · Submitted{" "}
                      {formatDateTime(payment.createdAt)}
                    </p>
                    {payment.reviewNote ? (
                      <p className="mt-2 text-neutral-700">
                        Note: {payment.reviewNote}
                      </p>
                    ) : null}
                    {payment.reviewedAt ? (
                      <p className="mt-1 text-xs text-neutral-600">
                        Reviewed {formatDateTime(payment.reviewedAt)}
                      </p>
                    ) : null}
                    {proofUrls[payment.id] ? (
                      <a
                        href={proofUrls[payment.id]}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-block font-medium text-brand-black underline decoration-brand-gold underline-offset-4 hover:text-brand-gold-dark"
                      >
                        View submitted proof
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {canSubmitProof ? (
            <div className="border-t border-neutral-200 pt-6">
              <h3 className="text-lg font-bold text-brand-black">
                Submit proof of payment
              </h3>
              <p className="mt-1 text-sm text-neutral-600">
                Upload your bank transfer confirmation. This records your
                submission for verification; it does not mark the order as paid.
              </p>
              <div className="mt-4">
                <PaymentProofForm
                  orderId={order.id}
                  defaultAmountCents={order.totalCents}
                />
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
