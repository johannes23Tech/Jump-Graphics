"use server";

import { revalidatePath } from "next/cache";

import { recordAuditEvent } from "@/lib/audit/log";
import { AuthorizationError, requirePermission } from "@/lib/auth/require-role";
import type { DesignerRoleFormState } from "@/lib/designers/action-state";
import { uuidSchema } from "@/lib/orders/schemas";
import { PERMISSIONS } from "@/lib/permissions/permissions";
import { getAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

async function getDesignerRoleId(
  admin: ReturnType<typeof getAdminClient>,
): Promise<{ id: number } | { error: string }> {
  const { data, error } = await admin
    .from("roles")
    .select("id")
    .eq("code", "designer")
    .maybeSingle();

  if (error) {
    return { error: `Failed to load the designer role: ${error.message}` };
  }

  if (!data) {
    return {
      error:
        "The designer role is missing. Apply the identity migration before managing designers.",
    };
  }

  return { id: (data as { id: number }).id };
}

export async function grantDesignerRole(
  _previousState: DesignerRoleFormState,
  formData: FormData,
): Promise<DesignerRoleFormState> {
  let actorId: string;

  try {
    const user = await requirePermission(PERMISSIONS.DESIGNERS_MANAGE);
    actorId = user.id;
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return {
        status: "error",
        message: "You do not have permission to manage designers.",
      };
    }

    throw error;
  }

  const parsed = uuidSchema.safeParse(formData.get("userId"));

  if (!parsed.success) {
    return { status: "error", message: "Select a valid user account." };
  }

  const admin = getAdminClient();
  const role = await getDesignerRoleId(admin);

  if ("error" in role) {
    return { status: "error", message: role.error };
  }

  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("id, email, full_name")
    .eq("id", parsed.data)
    .maybeSingle();

  if (profileError) {
    return {
      status: "error",
      message: `Could not load the user profile: ${profileError.message}`,
    };
  }

  if (!profile) {
    return { status: "error", message: "User account not found." };
  }

  const { data: existing, error: existingError } = await admin
    .from("user_roles")
    .select("user_id")
    .eq("user_id", parsed.data)
    .eq("role_id", role.id)
    .maybeSingle();

  if (existingError) {
    return {
      status: "error",
      message: `Could not check existing roles: ${existingError.message}`,
    };
  }

  if (existing) {
    return {
      status: "error",
      message: "This user already has the designer role.",
    };
  }

  const { error: insertError } = await admin.from("user_roles").insert({
    user_id: parsed.data,
    role_id: role.id,
  });

  if (insertError) {
    return {
      status: "error",
      message: insertError.message || "Could not grant the designer role.",
    };
  }

  const supabase = await createClient();
  await recordAuditEvent(supabase, {
    actorUserId: actorId,
    action: "designer.role_granted",
    entityType: "profile",
    entityId: parsed.data,
    metadata: { email: (profile as { email: string | null }).email },
  });

  revalidatePath("/admin/designers");
  revalidatePath("/admin/orders", "layout");
  revalidatePath("/designer");

  return { status: "success", message: "Designer role granted." };
}

export async function revokeDesignerRole(
  _previousState: DesignerRoleFormState,
  formData: FormData,
): Promise<DesignerRoleFormState> {
  let actorId: string;

  try {
    const user = await requirePermission(PERMISSIONS.DESIGNERS_MANAGE);
    actorId = user.id;
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return {
        status: "error",
        message: "You do not have permission to manage designers.",
      };
    }

    throw error;
  }

  const parsed = uuidSchema.safeParse(formData.get("userId"));

  if (!parsed.success) {
    return { status: "error", message: "Select a valid user account." };
  }

  const admin = getAdminClient();
  const role = await getDesignerRoleId(admin);

  if ("error" in role) {
    return { status: "error", message: role.error };
  }

  const { data: existing, error: existingError } = await admin
    .from("user_roles")
    .select("user_id")
    .eq("user_id", parsed.data)
    .eq("role_id", role.id)
    .maybeSingle();

  if (existingError) {
    return {
      status: "error",
      message: `Could not check existing roles: ${existingError.message}`,
    };
  }

  if (!existing) {
    return {
      status: "error",
      message: "This user does not have the designer role.",
    };
  }

  const { error: deleteError } = await admin
    .from("user_roles")
    .delete()
    .eq("user_id", parsed.data)
    .eq("role_id", role.id);

  if (deleteError) {
    return {
      status: "error",
      message: deleteError.message || "Could not remove the designer role.",
    };
  }

  const supabase = await createClient();
  await recordAuditEvent(supabase, {
    actorUserId: actorId,
    action: "designer.role_revoked",
    entityType: "profile",
    entityId: parsed.data,
  });

  revalidatePath("/admin/designers");
  revalidatePath("/admin/orders", "layout");
  revalidatePath("/designer");

  return { status: "success", message: "Designer role removed." };
}
