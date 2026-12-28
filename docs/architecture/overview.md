# Architecture Overview

## Layered request flow

```text
Browser
  -> App Router (app/)
  -> Server Actions / Route Handlers
  -> lib/auth
  -> lib/supabase
  -> PostgreSQL with Row Level Security (RLS)
```

### Browser

The browser renders the UI and may use `lib/supabase/client.ts`, which is created with `createBrowserClient` and the publishable key. Browser code is untrusted: hiding a control or route is never an authorization control.

### App Router

Pages and layouts live in `app/`. They may be Server Components or Client Components. Sensitive data access and secret usage stay in server code. With Cache Components enabled, components that read request data such as cookies must sit behind an appropriate `<Suspense>` boundary.

### Server Actions / Route Handlers

Server Actions and Route Handlers form the server mutation and API boundary. They validate input, load the current user, run `lib/auth` checks, and only then perform data access. They must not rely on client-side checks.

### `lib/auth`

- `getCurrentUser()` returns the Supabase user or `null`.
- `requireUser()` redirects unauthenticated callers to `/login`.
- `requireRole(allowedRoles)` loads the caller's own `user_roles` through the user-scoped client and throws `AuthorizationError` when the role is not allowed.
- `requirePermission(permission)` checks the role-to-permission mapping and throws `AuthorizationError` when the permission is absent.

`requireRole` and `requirePermission` work with the user-scoped Supabase client. The database policy on `user_roles` permits reading only the caller's own rows.

### `lib/supabase`

- `lib/supabase/client.ts` — browser client using `publicEnv` only.
- `lib/supabase/server.ts` — request-scoped server client built with `createServerClient` and `cookies()`. It acts as the user, so RLS still applies.
- `lib/supabase/admin.ts` — privileged `getAdminClient()` using `SUPABASE_SECRET_KEY`. The module imports `"server-only"` and the client is constructed on demand, never at module load.

### PostgreSQL with RLS

PostgreSQL is the final authorization boundary. Exposed `public` tables have RLS enabled, explicit grants, and policies based on `auth.uid()`, roles, and permissions. Server-side checks in `lib/auth` re-check access for defense in depth and better errors, but they do not replace RLS.

## Security rules

- **Authorization is enforced at the database layer (RLS) and re-checked in server code.**
- **The admin Supabase client bypasses RLS and must be server-only.** Never import `lib/supabase/admin.ts` from a Client Component. Call `getAdminClient()` only after explicit `requireRole`/`requirePermission` checks in trusted server code.
- **Payment verification is admin-only and requires the `payments.verify` permission.** Customer and designer roles never receive this permission.
- **Proof of payment upload never marks an order paid.** A submitted proof is only a claim; payment remains unverified until an authorized reviewer verifies it.
- Customer information is protected by RLS; designers only receive role-restricted access to their assigned work.
- Secrets stay in server environment variables. `SUPABASE_SECRET_KEY` has no `NEXT_PUBLIC_` prefix and must never be sent to the browser.

## Path and framework conventions

- TypeScript maps `@/*` to `./*`, so shared modules live at the project root and are imported as `@/lib/...`.
- Tailwind CSS v4 is configured through `@tailwindcss/turbopack` and `app/globals.css`; there is no `tailwind.config.js`.
- Next.js 16 uses `proxy.ts`, not `middleware.ts`. Neither file exists yet. When added later, `proxy.ts` is only for coarse request-boundary redirects and session refresh, never for fine-grained business authorization.
