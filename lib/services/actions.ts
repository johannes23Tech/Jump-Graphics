"use server";

import { updateTag } from "next/cache";

import { recordAuditEvent } from "@/lib/audit/log";
import { AuthorizationError, requirePermission } from "@/lib/auth/require-role";
import type { ServiceFormState } from "@/lib/services/action-state";
import { SERVICES_CACHE_TAG } from "@/lib/services/get-active-services";
import { serviceSchema } from "@/lib/services/schemas";
import { PERMISSIONS } from "@/lib/permissions/permissions";
import { createClient } from "@/lib/supabase/server";

export async function saveService(
  _previousState: ServiceFormState,
  formData: FormData,
): Promise<ServiceFormState> {
  let actorId: string;

  try {
    const user = await requirePermission(PERMISSIONS.SERVICES_MANAGE);
    actorId = user.id;
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return {
        status: "error",
        message: "You do not have permission to manage services.",
      };
    }

    throw error;
  }

  const parsed = serviceSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    price: formData.get("price"),
    revisionsIncluded: formData.get("revisionsIncluded"),
    sortOrder: formData.get("sortOrder"),
    isActive: formData.get("isActive") === "on",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ?? "Check the service values and try again.",
    };
  }

  const rawId = formData.get("id");
  const id = typeof rawId === "string" && rawId.trim() ? rawId.trim() : null;

  const values = {
    name: parsed.data.name,
    slug: parsed.data.slug,
    description: parsed.data.description,
    price_cents: parsed.data.price,
    revisions_included: parsed.data.revisionsIncluded,
    sort_order: parsed.data.sortOrder,
    is_active: parsed.data.isActive,
  };

  // User-scoped client: RLS enforces services.manage at the database layer too.
  const supabase = await createClient();
  const query = id
    ? supabase
        .from("services")
        .update(values)
        .eq("id", id)
        .select("id")
        .maybeSingle()
    : supabase.from("services").insert(values).select("id").maybeSingle();

  const { data, error } = await query;

  if (error) {
    if (error.code === "23505") {
      return {
        status: "error",
        message: "A service with this slug already exists. Choose a different slug.",
      };
    }

    return {
      status: "error",
      message: error.message || "Could not save the service.",
    };
  }

  if (!data) {
    return {
      status: "error",
      message: id
        ? "The service could not be updated. It may no longer exist or you may lack permission."
        : "The service could not be created. Check your permissions.",
    };
  }

  await recordAuditEvent(supabase, {
    actorUserId: actorId,
    action: id ? "service.updated" : "service.created",
    entityType: "service",
    entityId: (data as { id: string }).id,
    metadata: { slug: parsed.data.slug },
  });

  updateTag(SERVICES_CACHE_TAG);

  return {
    status: "success",
    message: id ? "Service updated." : "Service created.",
  };
}
