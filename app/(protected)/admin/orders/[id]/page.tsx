import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { CancelOrderForm } from "@/components/admin/cancel-order-form";
import {
  AssignDesignerForm,
  UnassignDesignerButton,
} from "@/components/admin/designer-assignment-manager";
import { PaymentReviewForm } from "@/components/admin/payment-review-form";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { AuthorizationError, requirePermission } from "@/lib/auth/require-role";
import { ORDER_DELIVERABLE_BUCKET } from "@/lib/orders/deliverables";
import { orderStatusBadgeVariant, orderStatusLabel } from "@/lib/orders/format";
import {
  formatFileSize,
  remainingRevisionRounds,
} from "@/lib/orders/fulfilment-format";
import {
  mapAssignmentRow,
  mapDeliverableRow,
  mapRevisionRow,
  type AssignedDesigner,
  type DesignerOption,
  type OrderAssignmentRow,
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
import {
  paymentStatusBadgeVariant,
  paymentStatusLabel,
} from "@/lib/payments/format";
import {
  mapPaymentRow,
  type Payment,
  type PaymentRow,
} from "@/lib/payments/types";
import { PERMISSIONS } from "@/lib/permissions/permissions";
import { formatRevisions, formatZar } from "@/lib/services/format";
import { getAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatDateTime, formatDateOnly } from "@/lib/utils/dates";

export const metadata: Metadata = {
  title: "Order details | JUMP GRAPHICS",
};

export default function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:py-20">
      <Link
        href="/admin/orders"
        className="text-sm font-medium text-neutral-600 underline decoration-brand-gold underline-offset-4 hover:text-brand-black"
      >
        Back to orders
      </Link>

      <div className="mt-8">
        <Suspense
          fallback={
            <p className="text-sm text-neutral-600">Loading order…</p>
          }
        >
          <AdminOrderDetailContent params={params} />
        </Suspense>
      </div>
    </section>
  );
}

type AdminOrderData = {
  order: Order;
  customer: { fullName: string | null; email: string | null } | null;
  assignedDesigners: AssignedDesigner[];
  designers: DesignerOption[];
  deliverables: OrderDeliverable[];
  deliverableUrls: Record<string, string>;
  revisions: OrderRevision[];
  payments: Payment[];
  proofUrls: Record<string, string>;
  canVerifyPayments: boolean;
};

type AdminOrderLoadResult =
  | { ok: true; data: AdminOrderData }
  | {
      ok: false;
      reason: "forbidden" | "not-found" | "error";
      message?: string;
    };

async function loadAdminOrder(id: string): Promise<AdminOrderLoadResult> {
  try {
    await requirePermission(PERMISSIONS.ORDERS_MANAGE);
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

  const { data: profileData, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", order.customerId)
    .maybeSingle();

  if (profileError) {
    return {
      ok: false,
      reason: "error",
      message: `Failed to load customer details: ${profileError.message}`,
    };
  }

  const profile = profileData as {
    full_name: string | null;
    email: string | null;
  } | null;

  const { data: paymentData, error: paymentsError } = await supabase
    .from("payments")
    .select(
      "id, order_id, submitted_by, amount_cents, method, reference, proof_path, status, review_note, reviewed_at, created_at",
    )
    .eq("order_id", order.id)
    .order("created_at", { ascending: false });

  if (paymentsError) {
    return {
      ok: false,
      reason: "error",
      message: `Failed to load payments: ${paymentsError.message}`,
    };
  }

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

  const { data: canVerify } = await supabase.rpc(
    "current_user_has_permission",
    { permission_code: PERMISSIONS.PAYMENTS_VERIFY },
  );

  const { data: assignmentData, error: assignmentError } = await supabase
    .from("order_assignments")
    .select("id, order_id, designer_id, assigned_by, created_at")
    .eq("order_id", order.id)
    .order("created_at", { ascending: true });

  if (assignmentError) {
    return {
      ok: false,
      reason: "error",
      message: `Failed to load designer assignments: ${assignmentError.message}`,
    };
  }

  const assignments = ((assignmentData ?? []) as OrderAssignmentRow[]).map(
    mapAssignmentRow,
  );
  const assignedIds = [
    ...new Set(assignments.map((assignment) => assignment.designerId)),
  ];
  const assignedProfiles = new Map<
    string,
    { full_name: string | null; email: string | null }
  >();

  if (assignedIds.length > 0) {
    const { data: assignedProfileData, error: assignedProfileError } =
      await supabase
        .from("profiles")
        .select("id, full_name, email")
        .in("id", assignedIds);

    if (assignedProfileError) {
      return {
        ok: false,
        reason: "error",
        message: `Failed to load assigned designers: ${assignedProfileError.message}`,
      };
    }

    for (const row of (assignedProfileData ?? []) as Array<{
      id: string;
      full_name: string | null;
      email: string | null;
    }>) {
      assignedProfiles.set(row.id, {
        full_name: row.full_name,
        email: row.email,
      });
    }
  }

  const assignedDesigners: AssignedDesigner[] = assignments.map(
    (assignment) => ({
      assignmentId: assignment.id,
      id: assignment.designerId,
      fullName: assignedProfiles.get(assignment.designerId)?.full_name ?? null,
      email: assignedProfiles.get(assignment.designerId)?.email ?? null,
      assignedAt: assignment.createdAt,
    }),
  );

  // Listing eligible designers needs role membership across users, so use
  // the server-only admin client after the permission check above.
  const admin = getAdminClient();
  const { data: designerRoleRow, error: designerRoleError } = await admin
    .from("roles")
    .select("id")
    .eq("code", "designer")
    .maybeSingle();

  if (designerRoleError) {
    return {
      ok: false,
      reason: "error",
      message: `Failed to load designer role: ${designerRoleError.message}`,
    };
  }

  let designers: DesignerOption[] = [];

  if (designerRoleRow) {
    const designerRoleId = (designerRoleRow as { id: number }).id;
    const { data: roleUsers, error: roleUsersError } = await admin
      .from("user_roles")
      .select("user_id")
      .eq("role_id", designerRoleId);

    if (roleUsersError) {
      return {
        ok: false,
        reason: "error",
        message: `Failed to load designers: ${roleUsersError.message}`,
      };
    }

    const designerIds = [
      ...new Set(
        ((roleUsers ?? []) as Array<{ user_id: string }>).map(
          (row) => row.user_id,
        ),
      ),
    ];

    if (designerIds.length > 0) {
      const { data: designerProfiles, error: designerProfilesError } =
        await admin
          .from("profiles")
          .select("id, full_name, email")
          .in("id", designerIds)
          .order("full_name", { ascending: true });

      if (designerProfilesError) {
        return {
          ok: false,
          reason: "error",
          message: `Failed to load designer profiles: ${designerProfilesError.message}`,
        };
      }

      designers = (
        (designerProfiles ?? []) as Array<{
          id: string;
          full_name: string | null;
          email: string | null;
        }>
      ).map((row) => ({
        id: row.id,
        fullName: row.full_name,
        email: row.email,
      }));
    }
  }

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
      customer: profile
        ? { fullName: profile.full_name, email: profile.email }
        : null,
      assignedDesigners,
      designers,
      deliverables,
      deliverableUrls,
      revisions,
      payments,
      proofUrls,
      canVerifyPayments: canVerify === true,
    },
  };
}

async function AdminOrderDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await loadAdminOrder(id);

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

    if (result.reason === "not-found") {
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
        <AlertTitle>Could not load order</AlertTitle>
        <AlertDescription>{result.message}</AlertDescription>
      </Alert>
    );
  }

  const {
    order,
    customer,
    assignedDesigners,
    designers,
    deliverables,
    deliverableUrls,
    revisions,
    payments,
    proofUrls,
    canVerifyPayments,
  } = result.data;
  const remainingRounds = remainingRevisionRounds(
    order.revisionsIncluded,
    revisions.length,
  );
  const cancellable =
    order.status !== "completed" && order.status !== "cancelled";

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

      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-brand-black">Customer</h2>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <p className="text-base font-semibold text-brand-black">
            {customer?.fullName ?? "Customer name not set"}
          </p>
          {customer?.email ? (
            <a
              href={`mailto:${customer.email}`}
              className="text-brand-black underline decoration-brand-gold underline-offset-4 hover:text-brand-gold-dark"
            >
              {customer.email}
            </a>
          ) : (
            <p className="text-neutral-600">Email not available</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-brand-black">Design team</h2>
          <p className="mt-1 text-sm text-neutral-600">
            Assigned designers only see the assigned order brief and
            deliverables. They cannot read customer contact details or payment
            information.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {assignedDesigners.length === 0 ? (
            <p className="text-sm text-neutral-600">
              No designer is assigned to this order yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {assignedDesigners.map((designer) => (
                <li
                  key={designer.assignmentId}
                  className="flex flex-col gap-3 rounded-md border border-neutral-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 text-sm">
                    <p className="font-semibold text-brand-black">
                      {designer.fullName ?? "Unnamed designer"}
                    </p>
                    {designer.email ? (
                      <p className="text-neutral-600">{designer.email}</p>
                    ) : null}
                    <p className="mt-1 text-xs text-neutral-600">
                      Assigned {formatDateTime(designer.assignedAt)}
                    </p>
                  </div>
                  <UnassignDesignerButton
                    orderId={order.id}
                    designerId={designer.id}
                  />
                </li>
              ))}
            </ul>
          )}

          {cancellable ? (
            <div className="border-t border-neutral-200 pt-5">
              <AssignDesignerForm orderId={order.id} designers={designers} />
            </div>
          ) : null}
        </CardContent>
      </Card>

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
            Deliverables &amp; revisions
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            {revisions.length} of {order.revisionsIncluded} included revision{" "}
            {order.revisionsIncluded === 1 ? "round" : "rounds"} used ·{" "}
            {remainingRounds} remaining.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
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
                      <p className="mt-2">
                        <a
                          href={deliverableUrls[deliverable.id]}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-brand-black underline decoration-brand-gold underline-offset-4 hover:text-brand-gold-dark"
                        >
                          View deliverable
                        </a>
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-neutral-200 pt-6">
            <h3 className="text-lg font-bold text-brand-black">
              Revision requests
            </h3>
            {revisions.length === 0 ? (
              <p className="mt-2 text-sm text-neutral-600">
                The customer has not requested any revisions.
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
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-brand-black">Payments</h2>
          <p className="mt-1 text-sm text-neutral-600">
            Proof of payment is only a claim until a user with{" "}
            <code>payments.verify</code> verifies it. Verifying moves the order
            to in progress.
          </p>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <p className="text-sm text-neutral-600">
              No proof of payment has been submitted yet.
            </p>
          ) : (
            <ul className="space-y-5">
              {payments.map((payment) => (
                <li
                  key={payment.id}
                  className="rounded-md border border-neutral-200 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-base font-bold text-brand-black">
                      {formatZar(payment.amountCents)}
                    </span>
                    <Badge variant={paymentStatusBadgeVariant(payment.status)}>
                      {paymentStatusLabel(payment.status)}
                    </Badge>
                  </div>
                  <div className="mt-2 space-y-1 text-sm text-neutral-600">
                    <p>Reference: {payment.reference}</p>
                    <p>Submitted {formatDateTime(payment.createdAt)}</p>
                    {payment.reviewNote ? (
                      <p className="text-neutral-700">
                        Note: {payment.reviewNote}
                      </p>
                    ) : null}
                    {payment.reviewedAt ? (
                      <p className="text-xs text-neutral-600">
                        Reviewed {formatDateTime(payment.reviewedAt)}
                      </p>
                    ) : null}
                    {proofUrls[payment.id] ? (
                      <p>
                        <a
                          href={proofUrls[payment.id]}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-brand-black underline decoration-brand-gold underline-offset-4 hover:text-brand-gold-dark"
                        >
                          View proof of payment
                        </a>
                      </p>
                    ) : null}
                  </div>

                  {payment.status === "submitted" ? (
                    <div className="mt-4 border-t border-neutral-200 pt-4">
                      {canVerifyPayments ? (
                        <PaymentReviewForm
                          orderId={order.id}
                          paymentId={payment.id}
                        />
                      ) : (
                        <Alert variant="info">
                          <AlertDescription>
                            Verifying payments requires the{" "}
                            <code>payments.verify</code> permission.
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {cancellable ? (
        <Card>
          <CardHeader>
            <h2 className="text-xl font-bold text-brand-black">
              Order actions
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Cancelling an order stops work on it. This cannot be undone.
            </p>
          </CardHeader>
          <CardContent>
            <CancelOrderForm orderId={order.id} />
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
