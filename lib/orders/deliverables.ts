export const ORDER_DELIVERABLE_BUCKET = "order-deliverables";

export const ORDER_DELIVERABLE_MAX_BYTES = 10 * 1024 * 1024;

export const ORDER_DELIVERABLE_MIME_TYPES = {
  "application/pdf": "pdf",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "application/zip": "zip",
} as const;

export type OrderDeliverableMimeType =
  keyof typeof ORDER_DELIVERABLE_MIME_TYPES;

export const ORDER_DELIVERABLE_ACCEPT =
  ".pdf,.png,.jpg,.jpeg,.webp,.zip,application/pdf,image/png,image/jpeg,image/webp,application/zip";
