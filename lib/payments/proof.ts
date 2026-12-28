export const PAYMENT_PROOF_MAX_BYTES = 5 * 1024 * 1024;

export const PAYMENT_PROOF_MIME_TYPES = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "application/pdf": "pdf",
} as const;

export type PaymentProofMimeType = keyof typeof PAYMENT_PROOF_MIME_TYPES;

export const PAYMENT_PROOF_ACCEPT =
  ".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg";
