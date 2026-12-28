import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { publicEnv } from "@/lib/env";

/**
 * Request-scoped Supabase client for Server Components, Server Actions, and
 * Route Handlers. It uses the current user's cookies, so Row Level Security
 * still applies.
 *
 * Create a fresh client for each request; never reuse it across requests.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Server Components cannot set cookies while rendering. Session
            // refresh writes must happen in a Server Action, Route Handler,
            // or a future root proxy.ts request-boundary helper.
          }
        },
      },
    },
  );
}
