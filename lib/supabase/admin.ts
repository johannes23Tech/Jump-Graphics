import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";

import { publicEnv, serverEnv } from "@/lib/env";

/**
 * Privileged Supabase client using SUPABASE_SECRET_KEY. It bypasses Row Level
 * Security and must only be imported by server code.
 *
 * The client is created on demand. Callers must run the required
 * requireRole/requirePermission checks before calling getAdminClient().
 */
export function getAdminClient() {
  return createSupabaseClient(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    serverEnv.SUPABASE_SECRET_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    },
  );
}
