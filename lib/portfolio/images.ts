export const PORTFOLIO_BUCKET = "portfolio";

export const PORTFOLIO_IMAGE_MAX_BYTES = 8 * 1024 * 1024;

export const PORTFOLIO_IMAGE_MIME_TYPES = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
} as const;

export type PortfolioImageMimeType = keyof typeof PORTFOLIO_IMAGE_MIME_TYPES;

export const PORTFOLIO_IMAGE_ACCEPT =
  ".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp";

export const PORTFOLIO_IMAGE_MAX_DIMENSION = 12000;
