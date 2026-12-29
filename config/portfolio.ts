export const PORTFOLIO_CATEGORIES = [
  "Event Flyer",
  "Church Graphics",
  "Brand Identity",
] as const;

export type PortfolioCategory = (typeof PORTFOLIO_CATEGORIES)[number];

export const portfolioFilters = ["All", ...PORTFOLIO_CATEGORIES] as const;

export type PortfolioFilter = (typeof portfolioFilters)[number];

/**
 * Secondary tags used to add a compact discovery row under the category
 * filters. Keep this list in sync with the check constraint in
 * supabase/migrations/0008_portfolio.sql.
 */
export const PORTFOLIO_TAGS = [
  "Sermon Packs",
  "Print + Social",
  "Fast Turnaround",
] as const;

export type PortfolioTag = (typeof PORTFOLIO_TAGS)[number];

export type PortfolioItem = {
  id: string;
  title: string;
  category: PortfolioCategory;
  summary: string;
  image: string;
  width: number;
  height: number;
  alt: string;
  tags: PortfolioTag[];
  sortOrder: number;
  createdAt: string;
};

/**
 * Restrained, distinct badge tints per category. Gold stays reserved for the
 * primary CTA; these tints only label each discipline.
 */
export const categoryTintClasses: Record<PortfolioCategory, string> = {
  "Event Flyer":
    "bg-[#f7ecd4]/95 text-[#5f460f] ring-[#c49a1a]/35",
  "Church Graphics":
    "bg-[#e7eef5]/95 text-[#27445c] ring-[#4b6f8f]/30",
  "Brand Identity":
    "bg-[#e9f1e9]/95 text-[#2f4f38] ring-[#557a5f]/30",
};

export function isPortfolioCategory(
  value: unknown,
): value is PortfolioCategory {
  return (
    typeof value === "string" &&
    (PORTFOLIO_CATEGORIES as readonly string[]).includes(value)
  );
}

export function isPortfolioTag(value: unknown): value is PortfolioTag {
  return (
    typeof value === "string" &&
    (PORTFOLIO_TAGS as readonly string[]).includes(value)
  );
}
