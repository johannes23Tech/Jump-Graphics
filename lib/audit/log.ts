import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

export type AuditEventInput = {
  actorUserId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
};

/**
 * Best-effort audit trail append. Audit failures never block the primary
 * action, but they are logged to the server console for follow-up.
 */
export async function recordAuditEvent(
  supabase: SupabaseClient,
  event: AuditEventInput,
): Promise<void> {
  try {
    const { error } = await supabase.from("audit_logs").insert({
      actor_user_id: event.actorUserId ?? null,
      action: event.action,
      entity_type: event.entityType,
      entity_id: event.entityId ?? null,
      metadata: event.metadata ?? {},
    });

    if (error) {
      console.error(`Failed to record audit event ${event.action}: ${error.message}`);
    }
  } catch (error) {
    console.error(`Failed to record audit event ${event.action}:`, error);
  }
}
