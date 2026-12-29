import type {
  PortfolioCategory,
  PortfolioItem,
  PortfolioTag,
} from "@/config/portfolio";

export type PortfolioItemRow = {
  id: string;
  title: string;
  category: PortfolioCategory;
  summary: string;
  alt_text: string;
  image_path: string;
  image_width: number;
  image_height: number;
  tags: string[] | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
};

export type AdminPortfolioItem = PortfolioItem & {
  imagePath: string;
  isActive: boolean;
};

export function mapPortfolioRow(
  row: PortfolioItemRow,
  imageUrl: string,
  validTags: readonly PortfolioTag[],
): PortfolioItem {
  const tags = (row.tags ?? []).filter((tag): tag is PortfolioTag =>
    (validTags as readonly string[]).includes(tag),
  );

  return {
    id: row.id,
    title: row.title,
    category: row.category,
    summary: row.summary,
    image: imageUrl,
    width: row.image_width,
    height: row.image_height,
    alt: row.alt_text,
    tags,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
  };
}
