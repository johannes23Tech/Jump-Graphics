# JUMP GRAPHICS — Project Status

## Current stack

- Next.js 16.5.3 (App Router)
- React 19.3.1
- Tailwind CSS 4.3.3 (v4 via `@tailwindcss/turbopack`)
- ESLint 9.39.5
- TypeScript 5.9.3
- Supabase packages installed: `@supabase/supabase-js` 2.121.0 and `@supabase/ssr` 0.12.7
- Zod 4.6.7
- Icons: `lucide-react`

## Milestone 0

**Status: In progress**

### Foundation in place

- Root-level shared modules under `lib/` using the existing `@/*` -> `./*` path alias.
- Environment validation in `lib/env.ts` with separate `publicEnv` and server-only `serverEnv`.
- Supabase clients in `lib/supabase/`:
  - `client.ts` — browser client using the publishable key.
  - `server.ts` — request-scoped client using cookies and RLS.
  - `admin.ts` — on-demand privileged client guarded by `server-only`.
- Role and permission definitions in `lib/permissions/permissions.ts`.
- Authentication and authorization helpers in `lib/auth/`.
- Initial identity, RBAC, and audit migration in `supabase/migrations/0001_identity_and_audit.sql`.
- Project documentation under `docs/`.

### Remaining / pending

- Apply and verify `0001_identity_and_audit.sql` against a Supabase project.
- Add authentication pages and sign-in/sign-out flows.
- Add `proxy.ts` later for coarse request-boundary redirects/session refresh only (Next.js 16 replaced `middleware.ts`; neither exists yet).
- Build feature milestones for orders, payments, designer workflows, and admin tools.

## Milestone 1

**Status: In progress**

### Added

- Brand and site configuration:
  - `config/brand.ts` — brand identity, placeholder contact details (to move to
    `business_settings` in Milestone 3), and `whatsappUrl()` helper.
  - `config/site.ts` — primary navigation and footer link groups.
- Utility `lib/utils/cn.ts` for class name composition.
- Tailwind v4 theme tokens and base styles in `app/globals.css` (brand colours,
  status colours, Geist font variables, `.text-balance` utility).
- UI primitives in `components/ui/`:
  - `button.tsx` — `buttonClasses()` helper and `Button` component with
    primary/secondary/outline/ghost/gold variants and sm/md/lg sizes.
  - `card.tsx` — `Card`, `CardHeader`, `CardContent`, `CardFooter`.
  - `badge.tsx` — status and brand badges.
  - `alert.tsx` — `Alert`, `AlertTitle`, `AlertDescription`.
  - `input.tsx`, `textarea.tsx`, `label.tsx` — form primitives.
- Public site layout in `components/layout/`:
  - `site-header.tsx` — sticky header with navigation and gold CTA.
  - `site-footer.tsx` — brand block, link groups, contact links, and legal links.
- Public route group `app/(public)/`:
  - `layout.tsx` — header/main/footer shell.
  - `page.tsx` — homepage (hero, how it works, why JUMP GRAPHICS,
    contact CTA).
  - `services/page.tsx` — honest placeholder page.
  - `rate-card/page.tsx` — placeholder page and stable QR destination.
  - `contact/page.tsx` — contact details using placeholder brand values; no
    form yet.
- Removed the starter `app/page.tsx` so the homepage lives only at
  `app/(public)/page.tsx`.
- Installed `lucide-react` for upcoming UI work.

### Remaining / pending

- Replace placeholder contact details with business settings (Milestone 3).
- Publish the full service catalogue and rate card.
- Build the contact form (Milestone 4/6).
- Build legal policy pages for `/policies/terms` and `/policies/privacy`.
- Add a mobile navigation menu (not included in the MVP header).

## Milestone 2

**Status: In progress**

### Added

- Supabase project configured locally and `0001_identity_and_audit.sql` applied
  and verified (6 tables, RLS, seeds, helpers, trigger).
- Email/password authentication flows:
  - `app/(auth)/login/page.tsx` and `components/auth/login-form.tsx`.
  - `app/(auth)/register/page.tsx` and `components/auth/register-form.tsx`.
  - Server actions in `lib/auth/actions.ts` for sign in, sign up, and sign out.
  - Validation schemas in `lib/auth/schemas.ts` and safe redirect helper in
    `lib/auth/next-path.ts`.
  - Email confirmation route handler at `app/auth/confirm/route.ts`.
- Session refresh and coarse route protection in `proxy.ts` (Next.js 16 proxy,
  not `middleware.ts`). It refreshes Supabase auth cookies, redirects
  unauthenticated visitors from `/account` and `/admin` to `/login`, and sends
  signed-in users away from the auth pages.
- Protected route group `app/(protected)/`:
  - `account/page.tsx` — requires an authenticated user, shows profile details,
    and provides sign-out.
  - `admin/page.tsx` — requires the `admin` or `owner` role and shows an access
    denied state for other signed-in users.
- SQL migration `supabase/migrations/0002_profile_on_signup.sql` to create a
  profile and assign the `customer` role when a new auth user is created. Applied
  and verified against the Supabase project (a temporary auth user received a
  profile and the `customer` role, and cleanup cascaded correctly).
- Header link to the sign-in area on desktop.

### Remaining / pending

- Test the full sign-up, email confirmation, sign-in, sign-out, and admin role
  flows in the browser.
- Add password reset / forgot-password flow.
- Add dynamic authenticated navigation (account menu) once account features
  grow.

## Milestone 3

**Status: In progress**

### Added

- SQL migration `supabase/migrations/0003_business_settings.sql`:
  - Single-row `business_settings` table seeded with the existing placeholder
    contact details.
  - RLS enabled: public `select` for `anon` and `authenticated`; `update`
    restricted to callers with `settings.manage`.
  - `updated_at` trigger using the shared `set_updated_at()` function.
- Business settings data layer:
  - `lib/business-settings/get-business-settings.ts` — cached (`use cache`,
    `cacheLife("hours")`, `cacheTag("business-settings")`) public settings
    loader using the publishable key.
  - `lib/business-settings/actions.ts` — `updateBusinessSettings` server action
    protected by `requirePermission(PERMISSIONS.SETTINGS_MANAGE)`, using the
    user-scoped client so RLS is enforced, then invalidating the cache tag.
  - `lib/business-settings/schemas.ts` — Zod validation for contact fields.
  - `lib/business-settings/types.ts` and `action-state.ts`.
  - `lib/utils/whatsapp.ts` — shared `whatsappUrl(phoneNumber, message?)`.
- Admin editor:
  - `app/(protected)/admin/settings/page.tsx` — requires `settings.manage` and
    renders the settings form or an access denied state.
  - `components/admin/business-settings-form.tsx` — client form with save
    feedback.
- Public site now reads contact details from `business_settings`:
  - `components/layout/site-footer.tsx`.
  - `app/(public)/page.tsx`.
  - `app/(public)/contact/page.tsx`.
  - `config/brand.ts` now contains brand identity only.
- Admin landing page links to Business settings when the signed-in user has
  `settings.manage`.

- `0003_business_settings.sql` applied and verified against the Supabase
  project: public read works, anonymous writes are denied, a signed-in customer
  is blocked by RLS, and a user with the `owner` role can update the row.
  Production build passes with public pages reading settings from the database.

### Remaining / pending

- Manually confirm the settings form save flow in the browser as an owner.

## Milestone 4

**Status: Complete**

### Added

- SQL migration `supabase/migrations/0004_services_and_contact.sql`:
  - `services` table (slug, name, description, price in cents, revisions
    included, active flag, sort order, timestamps) with a public read policy
    for active rows and `services.manage`-gated read-all/insert/update policies.
  - `contact_messages` table with public insert-only access and reads
    restricted to `orders.manage`. No seeded services or fabricated prices.
- Shared public data client `lib/supabase/public-data.ts`
  (`createPublicDataClient()`), also used by the cached business settings
  loader.
- Services data layer:
  - `lib/services/types.ts` and `format.ts` (`formatZar`, `formatRevisions`).
  - `lib/services/schemas.ts` — Zod validation (price string to cents, slug,
    revisions, sort order, active flag).
  - `lib/services/get-active-services.ts` — cached public loader (`use cache`,
    `cacheLife("hours")`, `cacheTag("services")`).
  - `lib/services/actions.ts` — `saveService` server action for create/update,
    gated by `services.manage`, using the user-scoped client for RLS, then
    invalidating the `services` cache tag.
  - `lib/services/action-state.ts`.
- Admin services management:
  - `app/(protected)/admin/services/page.tsx` — list of all services with
    active/inactive status, price, revisions, sort order and edit links.
  - `app/(protected)/admin/services/new/page.tsx` — create form.
  - `app/(protected)/admin/services/[id]/edit/page.tsx` — edit form (params
    read inside Suspense).
  - `components/admin/service-form.tsx` — shared client form.
- Contact inbox:
  - `lib/contact/schemas.ts`, `action-state.ts`, and `actions.ts` —
    `submitContactMessage` server action with a hidden honeypot field.
  - `components/contact/contact-form.tsx` — public contact form.
  - `app/(public)/contact/page.tsx` — direct contact details plus the form.
  - `app/(protected)/admin/messages/page.tsx` — inbox requiring
    `orders.manage`.
- Public catalogue:
  - `app/(public)/services/page.tsx` and `app/(public)/rate-card/page.tsx`
    render active services from the database; when the catalogue is empty they
    keep the existing honest placeholder copy. The rate card keeps the stable
    URL note for the printed QR code.
- Admin landing page links to Services (`services.manage`), Messages
  (`orders.manage`), and Business settings (`settings.manage`) based on the
  signed-in user's permissions.
- Rate card seed `supabase/migrations/0005_seed_rate_card_services.sql`, applied
  to the Supabase project: 33 active services with prices in cents, two
  revisions included, and sort order matching the poster columns (Design
  Services, Additional Services). The poster's premium note now appears on
  `/services` and `/rate-card`. The Restaurant Menu Package is excluded per
  `docs/business-rules/business-rules.md`.

### Verification

- `0004_services_and_contact.sql` applied and verified against the Supabase
  project:
  - Anonymous and customer reads of `services` return only active rows;
    anonymous/customer inserts are denied and customer updates affect no rows.
  - An admin (`services.manage`) can read active and inactive services and
    create/update rows.
  - Anonymous visitors can submit `contact_messages` but cannot read them;
    customers cannot read them; an admin (`orders.manage`) can read them.
    Message delete is denied through the API (no delete grant/policy).
  - Temporary verification rows and test user were removed after testing.
- `0005_seed_rate_card_services.sql` applied: anonymous read returns 33 active
  services in poster order, with no Restaurant Menu Package row.
- `npm run lint`, `npx tsc --noEmit`, and `npm run build` all pass; public
  pages prerender with the cached services loader, and admin routes render as
  partial prerender with Suspense boundaries.

### Remaining / pending

- Manually confirm the service create/edit and contact form flows in the
  browser as an admin.
- Update prices or add services through `/admin/services` as they change.

## Milestone 5

**Status: Complete (migration 0006 applied and verified)**

### Added

- SQL migration `supabase/migrations/0006_orders_and_payments.sql`:
  - Staff profile read policy for `orders.manage` and `payments.verify`.
  - `payment_settings` single-row table for optional EFT banking details,
    readable by signed-in users only and updatable with `settings.manage`.
  - `orders` table with generated `order_number` (`JG-YYYY-00001`), service
    snapshot fields, quantity/total checks, brief, optional deadline, revisions
    snapshot, and statuses (`awaiting_payment`, `in_progress`, `delivered`,
    `completed`, `cancelled`). Customers can insert only their own orders at the
    current active service price; staff with `orders.manage` can update.
  - `payments` table for EFT proof-of-payment claims: submitted, verified or
    rejected, with one submitted payment per order, review note/reviewer
    fields, and no direct API update/delete grants.
  - `review_payment()` security-definer RPC: requires `payments.verify`, marks
    the payment verified/rejected, and only moves an order to `in_progress`
    when a payment is verified.
  - Private `payment-proofs` storage bucket (5 MB limit; PDF/PNG/JPG) with
    policies for customers uploading to their own unpaid order, customer/staff
    read access, and orphan cleanup by the owner.
- Order data layer: `lib/orders/types.ts`, `format.ts`, `schemas.ts`,
  `action-state.ts`, `actions.ts` (`createOrder`).
- Payment data layer: `lib/payments/types.ts`, `format.ts`, `proof.ts`,
  `schemas.ts`, `action-state.ts`, `get-eft-details.ts`, `actions.ts`
  (`submitPaymentProof`, `reviewPayment`, `saveEftDetails`).
- Customer order flow:
  - `/services` cards now link to `/account/orders/new?service=<slug>`.
  - `app/(protected)/account/orders/page.tsx` — own orders list.
  - `app/(protected)/account/orders/new/page.tsx` and
    `components/orders/order-form.tsx` — order intake with live total.
  - `app/(protected)/account/orders/[id]/page.tsx` — order summary, EFT
    instructions, payment history, signed proof links, and proof submission
    form.
  - `components/orders/payment-proof-form.tsx` — proof upload claiming payment
    (never marks the order paid).
  - `/account` links to My orders and ordering.
- Admin order/payment flow:
  - `app/(protected)/admin/orders/page.tsx` — all orders with customer info.
  - `app/(protected)/admin/orders/[id]/page.tsx` — order, customer, payment
    history, signed proof links, and verify/reject controls gated by
    `payments.verify`.
  - `components/admin/payment-review-form.tsx`.
  - Admin landing page links to Orders.
- Settings:
  - `app/(protected)/admin/settings/page.tsx` now also manages EFT payment
    details via `components/admin/payment-details-form.tsx`.
- `formatZar()` now formats ZAR deterministically (`R1,499.00`) to avoid
  server/client hydration differences.
- `next.config.ts`: `experimental.serverActions.bodySizeLimit` set to `8mb` for
  payment proof uploads (5 MB file limit plus overhead).

### Verification

- `0006_orders_and_payments.sql` applied and verified against the Supabase
  project with temporary customer, designer, admin, and owner users plus two
  test orders (77 checks passed, all test data and storage objects removed):
  - Anonymous users cannot read `orders`, `payments`, or `payment_settings`.
  - Customers can create orders only for themselves at the current active
    service price, revisions, and snapshot values; tampered price/total,
    fake service snapshot, altered status, and orders for another customer are
    rejected by RLS. Order numbers follow `JG-YYYY-00001`.
  - Orders are readable only by their customer and staff with `orders.manage`
    or `payments.verify`; other customers and designers see none. Customers
    cannot update or delete orders; admins can update status.
  - `payment_settings` is readable by signed-in users; customers and admins
    without `settings.manage` cannot update it, while the owner can.
  - Private `payment-proofs` uploads work only for the order owner while the
    order is `awaiting_payment`; other customers and designers are denied
    upload/download/signed URLs; admin/owner can view proofs. Owners can delete
    unreferenced orphan objects but not objects referenced by a payment row.
  - Customers can insert only `submitted` EFT claims for their own awaiting
    order; forged `submitted_by`, `verified` status, card method, and claims for
    another customer are denied. One submitted claim per order is enforced.
    Direct payment update/delete is denied for customers and admins.
  - Submitting proof leaves the order `awaiting_payment`.
  - `review_payment()` is denied to anon, customer, and designer; rejects
    recording reviewer/note without changing order status; rejects duplicate
    review; a rejected claim can be resubmitted; admin and owner verification
    records reviewer and moves the order to `in_progress`; no further claims
    or uploads are accepted after that.
- `npm run lint`, `npx tsc --noEmit`, and `npm run build` all pass.

### Remaining / pending

- No seeded auth users exist; register an account at `/register` and assign an
  `admin` (`role_id = 3`) or `owner` (`role_id = 4`) role when admin access is
  needed.
- Manually confirm the order creation, proof upload, and admin verification
  flows in the browser with a real signed-in account.

## Existing app baseline

The App Router lives at the project root in `app/`. `app/layout.tsx` remains the
root layout with the Geist font configuration and has not been replaced.
`app/globals.css` now holds the JUMP GRAPHICS Tailwind v4 theme.
