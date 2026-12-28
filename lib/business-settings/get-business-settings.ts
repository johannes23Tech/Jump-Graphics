import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import type { BusinessSettings } from "@/lib/business-settings/types";
import { createPublicDataClient } from "@/lib/supabase/public-data";

export const BUSINESS_SETTINGS_CACHE_TAG = "business-settings";

type BusinessSettingsRow = {
  phone: string;
  phone_e164: string;
  email: string;
  whatsapp: string;
  instagram: string;
  instagram_url: string;
};

/**
 * Loads the public contact settings from business_settings. Cached and tagged
 * so public pages stay static and can be refreshed after an admin update.
 */
export async function getBusinessSettings(): Promise<BusinessSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag(BUSINESS_SETTINGS_CACHE_TAG);

  const supabase = createPublicDataClient();

  const { data, error } = await supabase
    .from("business_settings")
    .select("phone, phone_e164, email, whatsapp, instagram, instagram_url")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load business settings: ${error.message}`);
  }

  const row = data as BusinessSettingsRow | null;

  if (!row) {
    throw new Error(
      "Business settings row is missing. Apply migration 0003_business_settings.sql.",
    );
  }

  return {
    phone: row.phone,
    phoneE164: row.phone_e164,
    email: row.email,
    whatsapp: row.whatsapp,
    instagram: row.instagram,
    instagramUrl: row.instagram_url,
  };
}
