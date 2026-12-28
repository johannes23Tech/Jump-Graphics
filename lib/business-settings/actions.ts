"use server";

import { updateTag } from "next/cache";

import { recordAuditEvent } from "@/lib/audit/log";
import { AuthorizationError, requirePermission } from "@/lib/auth/require-role";
import type { BusinessSettingsFormState } from "@/lib/business-settings/action-state";
import { BUSINESS_SETTINGS_CACHE_TAG } from "@/lib/business-settings/get-business-settings";
import { businessSettingsSchema } from "@/lib/business-settings/schemas";
import { PERMISSIONS } from "@/lib/permissions/permissions";
import { createClient } from "@/lib/supabase/server";

export async function updateBusinessSettings(
  _previousState: BusinessSettingsFormState,
  formData: FormData,
): Promise<BusinessSettingsFormState> {
  let actorId: string;

  try {
    const user = await requirePermission(PERMISSIONS.SETTINGS_MANAGE);
    actorId = user.id;
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return {
        status: "error",
        message: "You do not have permission to update business settings.",
      };
    }

    throw error;
  }

  const parsed = businessSettingsSchema.safeParse({
    phone: formData.get("phone"),
    phoneE164: formData.get("phoneE164"),
    email: formData.get("email"),
    whatsapp: formData.get("whatsapp"),
    instagram: formData.get("instagram"),
    instagramUrl: formData.get("instagramUrl"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ?? "Check the settings values and try again.",
    };
  }

  // Use the user-scoped client so RLS enforces settings.manage at the database
  // layer as well as the server-side permission check above.
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("business_settings")
    .update({
      phone: parsed.data.phone,
      phone_e164: parsed.data.phoneE164,
      email: parsed.data.email,
      whatsapp: parsed.data.whatsapp,
      instagram: parsed.data.instagram,
      instagram_url: parsed.data.instagramUrl,
    })
    .eq("id", 1)
    .select("id")
    .maybeSingle();

  if (error) {
    return {
      status: "error",
      message: error.message || "Could not save business settings.",
    };
  }

  if (!data) {
    return {
      status: "error",
      message:
        "The settings row could not be updated. Check your permissions or apply migration 0003_business_settings.sql.",
    };
  }

  await recordAuditEvent(supabase, {
    actorUserId: actorId,
    action: "business_settings.updated",
    entityType: "business_settings",
  });

  updateTag(BUSINESS_SETTINGS_CACHE_TAG);

  return {
    status: "success",
    message: "Business settings saved.",
  };
}
