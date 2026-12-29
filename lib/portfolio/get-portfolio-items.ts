import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { PORTFOLIO_TAGS, type PortfolioItem } from "@/config/portfolio";
import { PORTFOLIO_BUCKET } from "@/lib/portfolio/images";
import {
  mapPortfolioRow,
  type PortfolioItemRow,
} from "@/lib/portfolio/types";
import { createPublicDataClient } from "@/lib/supabase/public-data";

export const PORTFOLIO_CACHE_TAG = "portfolio";

const PORTFOLIO_COLUMNS =
  "id, title, category, summary, alt_text, image_path, image_width, image_height, tags, is_active, sort_order, created_at";

/**
 * Loads active portfolio items from the database for the public Selected Work
 * gallery. Cached and tagged so the landing page can stay static and be
 * refreshed after an admin upload, update or delete.
 *
 * Returns an empty list (rather than crashing the homepage) if the table has
 * not been created yet, so the gallery can show its honest empty state.
 */
export async function getPortfolioItems(): Promise<PortfolioItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PORTFOLIO_CACHE_TAG);

  const supabase = createPublicDataClient();
  const { data, error } = await supabase
    .from("portfolio_items")
    .select(PORTFOLIO_COLUMNS)
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    console.error(`Failed to load portfolio items: ${error.message}`);
    return [];
  }

  return ((data ?? []) as PortfolioItemRow[]).map((row) => {
    const {
      data: { publicUrl },
    } = supabase.storage.from(PORTFOLIO_BUCKET).getPublicUrl(row.image_path);

    return mapPortfolioRow(row, publicUrl, PORTFOLIO_TAGS);
  });
}
