export const PAYMENT_STATUSES = ["submitted", "verified", "rejected"] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export type Payment = {
  id: string;
  orderId: string;
  submittedBy: string;
  amountCents: number;
  method: string;
  reference: string;
  proofPath: string;
  status: PaymentStatus;
  reviewNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
};

export type PaymentRow = {
  id: string;
  order_id: string;
  submitted_by: string;
  amount_cents: number;
  method: string;
  reference: string;
  proof_path: string;
  status: string;
  review_note: string | null;
  reviewed_at: string | null;
  created_at: string;
};

export function mapPaymentRow(row: PaymentRow): Payment {
  const status = (PAYMENT_STATUSES as readonly string[]).includes(row.status)
    ? (row.status as PaymentStatus)
    : "submitted";

  return {
    id: row.id,
    orderId: row.order_id,
    submittedBy: row.submitted_by,
    amountCents: row.amount_cents,
    method: row.method,
    reference: row.reference,
    proofPath: row.proof_path,
    status,
    reviewNote: row.review_note,
    reviewedAt: row.reviewed_at,
    createdAt: row.created_at,
  };
}

export type EftDetails = {
  bankName: string | null;
  accountName: string | null;
  accountNumber: string | null;
  branchCode: string | null;
};

export function hasEftDetails(details: EftDetails): boolean {
  return Boolean(
    details.bankName ||
      details.accountName ||
      details.accountNumber ||
      details.branchCode,
  );
}
