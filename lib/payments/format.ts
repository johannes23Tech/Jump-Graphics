import type { PaymentStatus } from "@/lib/payments/types";

export type PaymentBadgeVariant = "warning" | "success" | "danger";

const paymentStatusLabels: Record<PaymentStatus, string> = {
  submitted: "Awaiting verification",
  verified: "Verified",
  rejected: "Rejected",
};

const paymentStatusVariants: Record<PaymentStatus, PaymentBadgeVariant> = {
  submitted: "warning",
  verified: "success",
  rejected: "danger",
};

export function paymentStatusLabel(status: PaymentStatus): string {
  return paymentStatusLabels[status];
}

export function paymentStatusBadgeVariant(
  status: PaymentStatus,
): PaymentBadgeVariant {
  return paymentStatusVariants[status];
}
