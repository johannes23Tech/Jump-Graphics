import type { Service } from "@/lib/services/types";

export type CatalogCategoryId =
  | "email-signature"
  | "branding"
  | "social-media"
  | "church-events"
  | "print-marketing"
  | "digital-web"
  | "documents-admin";

export type CatalogCategory = {
  id: CatalogCategoryId;
  label: string;
  description: string;
};

export const CATALOG_CATEGORIES: readonly CatalogCategory[] = [
  {
    id: "email-signature",
    label: "Email Signature Design",
    description: "Professional signatures for Gmail, Outlook and Apple Mail.",
  },
  {
    id: "branding",
    label: "Branding & Logos",
    description: "Logos, brand style kits, stationery and identity packages.",
  },
  {
    id: "social-media",
    label: "Social Media",
    description: "Posts, carousels, covers and channel artwork.",
  },
  {
    id: "church-events",
    label: "Church & Events",
    description: "Flyers, banners, invitations and certificates.",
  },
  {
    id: "print-marketing",
    label: "Print & Marketing",
    description: "Brochures, catalogues, packaging and company profiles.",
  },
  {
    id: "digital-web",
    label: "Digital & Web",
    description: "Landing pages, UI design, motion and mockups.",
  },
  {
    id: "documents-admin",
    label: "Documents & Admin",
    description: "CVs, pitch decks, invoices and quotation templates.",
  },
] as const;

const SERVICE_CATEGORY_MAP: Record<string, CatalogCategoryId> = {
  "email-signature-design": "email-signature",
  "logo-design": "branding",
  "brand-style-kit": "branding",
  "stationery-design-suite": "branding",
  "brand-identity-package": "branding",
  "social-media-post-design": "social-media",
  "instagram-carousel": "social-media",
  "social-media-monthly-package": "social-media",
  "youtube-thumbnail-design": "social-media",
  "youtube-banner-design": "social-media",
  "linkedin-banner-design": "social-media",
  "facebook-cover-design": "social-media",
  "flyer-poster-design": "church-events",
  "banner-signage-design": "church-events",
  "event-invitation-design": "church-events",
  "certificate-design": "church-events",
  "business-card-design": "print-marketing",
  "product-label-design": "print-marketing",
  "menu-design": "print-marketing",
  "brochure-design": "print-marketing",
  "product-catalogue-design": "print-marketing",
  "packaging-design": "print-marketing",
  "company-profile-design": "print-marketing",
  "e-book-pdf-design": "print-marketing",
  "photo-editing-retouching": "digital-web",
  "3d-product-mockups": "digital-web",
  "motion-graphics": "digital-web",
  "landing-page-design": "digital-web",
  "website-ui-design": "digital-web",
  "logo-animation": "digital-web",
  "cv-resume-design": "documents-admin",
  "invoice-quotation-template": "documents-admin",
  "presentation-pitch-deck": "documents-admin",
};

const PRINT_READY_SLUGS = new Set<string>([
  "business-card-design",
  "flyer-poster-design",
  "product-label-design",
  "menu-design",
  "banner-signage-design",
  "stationery-design-suite",
  "brochure-design",
  "product-catalogue-design",
  "packaging-design",
  "company-profile-design",
  "cv-resume-design",
  "invoice-quotation-template",
  "certificate-design",
  "event-invitation-design",
  "e-book-pdf-design",
  "photo-editing-retouching",
]);

export type DeliveryType = "digital" | "print";

export type CatalogSort = "popular" | "price-asc" | "newest";

export const CATALOG_SORTS: readonly { value: CatalogSort; label: string }[] = [
  { value: "popular", label: "Popular" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "newest", label: "Newest" },
] as const;

export const DELIVERY_FILTERS: readonly { id: DeliveryType | "eft"; label: string }[] = [
  { id: "digital", label: "Digital delivery" },
  { id: "print", label: "Print-ready files" },
  { id: "eft", label: "EFT order — manual confirmation" },
] as const;

export const QUICK_TAGS = [
  { id: "email-signature", label: "email signature", kind: "category", categoryId: "email-signature" },
  { id: "brand-identity", label: "brand identity", kind: "category", categoryId: "branding" },
  { id: "church-graphics", label: "church graphics", kind: "category", categoryId: "church-events" },
  { id: "social-media", label: "social media", kind: "category", categoryId: "social-media" },
  { id: "rate-card", label: "rate card", kind: "link", href: "/rate-card" },
  { id: "revisions", label: "2 revisions", kind: "revisions" },
  { id: "eft-order", label: "EFT order", kind: "eft" },
] as const;

export type QuickTag = (typeof QUICK_TAGS)[number];

export function getServiceCategoryId(service: Pick<Service, "slug">): CatalogCategoryId {
  return SERVICE_CATEGORY_MAP[service.slug] ?? "print-marketing";
}

export function getCategoryLabel(categoryId: CatalogCategoryId): string {
  return (
    CATALOG_CATEGORIES.find((category) => category.id === categoryId)?.label ??
    "Design Services"
  );
}

export function getServiceDeliveryTypes(service: Pick<Service, "slug">): DeliveryType[] {
  return PRINT_READY_SLUGS.has(service.slug) ? ["digital", "print"] : ["digital"];
}

export function getServiceCategoryLabel(service: Pick<Service, "slug">): string {
  return getCategoryLabel(getServiceCategoryId(service));
}

export function formatCategoryLabel(categoryId: string): string {
  return (
    CATALOG_CATEGORIES.find((category) => category.id === categoryId)?.label ??
    "Design Services"
  );
}

export function getOrderHeroHeading(
  service: Pick<Service, "name"> | null,
): { subject: string; suffix: string } {
  if (!service) return { subject: "Design", suffix: "Services" };

  const name = service.name.trim();
  if (name.endsWith(" Design")) {
    return {
      subject: name.slice(0, -" Design".length).trim(),
      suffix: "Design",
    };
  }

  return { subject: name, suffix: "" };
}

export function sortServices(
  services: Service[],
  sort: CatalogSort,
): Service[] {
  const copy = [...services];
  if (sort === "price-asc") {
    return copy.sort(
      (a, b) => a.priceCents - b.priceCents || a.sortOrder - b.sortOrder,
    );
  }
  if (sort === "newest") {
    return copy.sort((a, b) => {
      const aTime = a.createdAt ? Date.parse(a.createdAt) : Number.NaN;
      const bTime = b.createdAt ? Date.parse(b.createdAt) : Number.NaN;
      if (!Number.isNaN(aTime) && !Number.isNaN(bTime) && aTime !== bTime) {
        return bTime - aTime;
      }
      return b.sortOrder - a.sortOrder;
    });
  }
  return copy.sort(
    (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
  );
}
