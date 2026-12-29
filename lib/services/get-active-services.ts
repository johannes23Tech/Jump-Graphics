import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { mapServiceRow, type Service, type ServiceRow } from "@/lib/services/types";
import { createPublicDataClient } from "@/lib/supabase/public-data";

export const SERVICES_CACHE_TAG = "services";

export async function getActiveServices(): Promise<Service[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(SERVICES_CACHE_TAG);

  const supabase = createPublicDataClient();
  const { data, error } = await supabase
    .from("services")
    .select(
      "id, slug, name, description, price_cents, revisions_included, is_active, sort_order, created_at",
    )
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Failed to load services: ${error.message}`);
  }

  return ((data ?? []) as ServiceRow[]).map(mapServiceRow);
}
