export type BriefSelection = {
  details: string[];
  detailOther: string;
  emailClient: string;
  style: string;
  styleOther: string;
  colorSource: string;
  customColors: string;
  deliverables: string[];
  notes: string;
};

export type StagedAsset = {
  id: string;
  name: string;
  size: number;
  type: string;
  status: "uploading" | "uploaded";
  previewUrl?: string;
};

export const DETAIL_OPTIONS = [
  "Full name",
  "Job title / role",
  "Phone / WhatsApp number",
  "Website URL",
  "Social links",
  "Tagline / banner",
  "Disclaimer / legal note",
  "Other",
] as const;

export const EMAIL_CLIENT_OPTIONS = [
  "Gmail",
  "Outlook (Desktop/Web)",
  "Apple Mail",
  "Not sure (send image + setup guide)",
] as const;

export const STYLE_OPTIONS = [
  "Clean & minimal",
  "Bold & editorial",
  "Dark/accented",
  "Match existing brand",
  "Other",
] as const;

export const COLOR_SOURCE_OPTIONS = [
  "Uploaded logo colors",
  "Gold & charcoal (#141414 / #C49A1A)",
  "Custom hex/notes",
] as const;

export const DELIVERABLE_OPTIONS = [
  "Clickable links/icons",
  "Mobile-friendly layout",
  "Banner/promo slot",
] as const;

export const EMAIL_SIGNATURE_DEFAULTS: BriefSelection = {
  details: [
    "Full name",
    "Job title / role",
    "Phone / WhatsApp number",
    "Website URL",
    "Social links",
  ],
  detailOther: "",
  emailClient: "",
  style: "Match existing brand",
  styleOther: "",
  colorSource: "Uploaded logo colors",
  customColors: "",
  deliverables: ["Clickable links/icons", "Mobile-friendly layout"],
  notes: "",
};

export function getDefaultBriefSelection(serviceSlug: string): BriefSelection {
  if (serviceSlug === "email-signature-design") {
    return {
      ...EMAIL_SIGNATURE_DEFAULTS,
      details: [...EMAIL_SIGNATURE_DEFAULTS.details],
      deliverables: [...EMAIL_SIGNATURE_DEFAULTS.deliverables],
    };
  }

  return {
    details: [],
    detailOther: "",
    emailClient: "",
    style: "",
    styleOther: "",
    colorSource: "",
    customColors: "",
    deliverables: [],
    notes: "",
  };
}

export function hasBriefContent(selection: BriefSelection): boolean {
  return (
    selection.details.length > 0 ||
    selection.notes.trim().length > 0 ||
    selection.deliverables.length > 0 ||
    Boolean(selection.emailClient) ||
    Boolean(selection.style) ||
    Boolean(selection.colorSource) ||
    Boolean(selection.detailOther.trim()) ||
    Boolean(selection.styleOther.trim()) ||
    Boolean(selection.customColors.trim())
  );
}

export function synthesizeBrief(
  serviceName: string,
  selection: BriefSelection,
  assets: StagedAsset[],
): string {
  const lines: string[] = [`Service: ${serviceName}`];

  const details = selection.details.filter((detail) => detail !== "Other");
  if (details.length > 0) {
    lines.push(`Details to include: ${details.join(", ")}`);
  }
  if (selection.details.includes("Other") && selection.detailOther.trim()) {
    lines.push(`Other detail: ${selection.detailOther.trim()}`);
  } else if (selection.details.includes("Other")) {
    lines.push("Details to include: Other");
  }

  if (selection.emailClient) {
    lines.push(`Email client / target format: ${selection.emailClient}`);
  }
  if (selection.style) {
    const styleValue =
      selection.style === "Other" && selection.styleOther.trim()
        ? `Other — ${selection.styleOther.trim()}`
        : selection.style;
    lines.push(`Style / vibe: ${styleValue}`);
  }
  if (selection.colorSource) {
    const colorValue =
      selection.colorSource === "Custom hex/notes" && selection.customColors.trim()
        ? `Custom hex/notes — ${selection.customColors.trim()}`
        : selection.colorSource;
    lines.push(`Color source: ${colorValue}`);
  }
  if (selection.deliverables.length > 0) {
    lines.push(`Deliverable needs: ${selection.deliverables.join(", ")}`);
  }
  if (assets.length > 0) {
    lines.push(
      `Uploaded assets (staged locally): ${assets
        .map((asset) => asset.name)
        .join(", ")}`,
    );
  }
  if (selection.notes.trim()) {
    lines.push(`Extra notes / exact spelling: ${selection.notes.trim()}`);
  }

  return lines.join("\n").slice(0, 5000);
}

export function validateAssetFile(file: File): string | null {
  const allowedTypes = new Set([
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/svg+xml",
    "application/pdf",
  ]);
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const allowedExtensions = new Set([
    "png",
    "jpg",
    "jpeg",
    "webp",
    "svg",
    "pdf",
  ]);

  if (!allowedTypes.has(file.type) && !allowedExtensions.has(extension)) {
    return `${file.name}: use PNG, JPG, WebP, SVG or PDF.`;
  }

  if (file.size > 10 * 1024 * 1024) {
    return `${file.name}: must be 10 MB or smaller.`;
  }

  if (file.size === 0) {
    return `${file.name}: the file is empty.`;
  }

  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
