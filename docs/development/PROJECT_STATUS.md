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

## Milestone 6

**Status: Complete (migration 0007 applied and verified)**

### Added

- SQL migration `supabase/migrations/0007_designer_fulfilment_and_revisions.sql`
  (applied):
  - `user_has_role()` security-definer helper.
  - `order_assignments` table with RLS: designers may read only their own
    assignments; users with `orders.manage` can read/insert/delete; inserts
    require the target user to hold the `designer` role and the order to be
    `awaiting_payment`, `in_progress`, or `delivered`.
  - `is_assigned_to_order()` security-definer helper that re-checks the user
    still holds the `designer` role, so revoking the role removes access.
  - `orders_select_assigned_designer` policy so assigned designers can read
    only their assigned orders (no customer payment/contact data exposure).
  - `order_revisions` table (select-only for authenticated; writes only via
    RPCs).
  - `order_deliverables` table with insert limited to the assigned designer
    while the order is `in_progress` and paths prefixed by the order id.
  - Security-definer RPCs: `request_order_revision()` (customer, delivered
    orders only, enforces per-order `revisions_included`), `accept_order_delivery()`
    (customer, delivered → completed), and `mark_order_delivered()` (assigned
    designer or `orders.manage`, requires at least one deliverable, resolves
    open revisions, `in_progress` → `delivered`).
  - Private `order-deliverables` storage bucket (10 MB; PDF/PNG/JPG/WEBP/ZIP)
    with upload/select/orphan-delete policies.
- Fulfilment data layer: `lib/orders/fulfilment-types.ts`,
  `lib/orders/deliverables.ts`, `lib/orders/fulfilment-format.ts`, and
  `lib/orders/fulfilment-actions.ts` (assign/unassign designer, upload
  deliverable, mark delivered, request revision, accept delivery, cancel
  order).
- Designer workspace:
  - `app/(protected)/designer/page.tsx` — assigned orders list.
  - `app/(protected)/designer/orders/[id]/page.tsx` — order brief, revisions,
    deliverables, upload form, and mark-delivered control.
  - `components/designer/deliverable-upload-form.tsx` and
    `components/designer/mark-delivered-form.tsx`.
- Customer order page (`/account/orders/[id]`): delivery and revision card
  with deliverable links, revision history, rounds remaining, accept-delivery
  and revision-request forms.
- Admin order page (`/admin/orders/[id]`): design team card (assign/unassign),
  deliverables and revisions card, and order cancellation card.
- `/account` shows Designer workspace and Admin links based on roles.
- `proxy.ts` protects `/designer` routes; `next.config.ts` server action body
  limit raised to `15mb` for 10 MB deliverables.

### Verification

- `0007_designer_fulfilment_and_revisions.sql` applied ("Success. No rows
  returned") and verified live with temporary customer, other-customer,
  designer, second-designer, and admin users plus test orders/payments (101
  checks passed, all test data/users/storage objects removed; final state: 1
  owner auth user, 0 orders/payments/assignments/revisions/deliverables).
- Assignment RLS: only `orders.manage` can assign, the target must hold the
  `designer` role, duplicates and non-designer targets are rejected, and
  cancelled/completed orders cannot receive assignments.
- Designers read only assigned orders/assignments/deliverables/revisions;
  unassigned designers and other customers see none. `is_assigned_to_order()`
  and order visibility both fail after the designer role is revoked.
- Deliverable uploads (storage + row) work only for the assigned designer
  while the order is `in_progress`; uploads while `awaiting_payment`, by the
  customer, by an admin, or by an unassigned designer are denied. Private
  signed URLs work for the owning customer, assigned designer, and admin only;
  referenced objects cannot be deleted by the designer, while orphan objects
  can.
- `mark_order_delivered()` requires `in_progress` plus at least one
  deliverable, is denied to customers/unassigned designers, and resolves open
  revisions with the designer as resolver. `request_order_revision()` is
  customer-only, delivered-only, enforces message length, returns the order to
  `in_progress`, and rejects a third round (two included). `accept_order_delivery()`
  is customer-only and moves delivered → completed.
- Admin cancellation of an order works through RLS while customers cannot
  cancel directly; anonymous access to all new RPCs is denied.
- `npm run lint`, `npx tsc --noEmit`, and `npm run build` all pass.

### Remaining / pending

- Manual browser check of designer, customer, and admin fulfilment flows.

## Milestone 7

**Status: Complete (verified live)**

Migration 0007 is applied; owner account `Thato.admin@jumpgraphics.com` exists
with the owner role.

### Added

- Audit logging helper `lib/audit/log.ts` (`recordAuditEvent`, best-effort).
- Audit events recorded for order creation/cancellation/designer assignment/
  deliverable upload/delivery/acceptance/revision requests, payment proof
  submission/review, EFT details, business settings, services, and designer
  role grants/revocations.
- Designer role management:
  - `lib/designers/actions.ts` (`grantDesignerRole`, `revokeDesignerRole`)
    gated by `designers.manage`, using the admin client after the permission
    check.
  - `components/admin/designer-role-form.tsx`.
  - `app/(protected)/admin/designers/page.tsx`.
- Audit log viewer `app/(protected)/admin/audit/page.tsx` gated by
  `audit.read`, reading `audit_logs` via the user-scoped client with actor
  profile labels.
- Admin landing page (`/admin`) now links to Designers and Audit log based on
  permissions and updated copy.
- Placeholder legal pages `/policies/terms` and `/policies/privacy` with
  honest placeholder copy (footer links now resolve).

### Verification

- `npm run lint`, `npx tsc --noEmit`, and `npm run build` all pass.
- Live verification (included in the 101-check Milestone 6 run): designer role
  revocation removes order and deliverable access; audit log append works for
  authenticated users without returning the row; customers and designers cannot
  read audit rows, admins can read them, and API update/delete of audit rows is
  denied; admin order cancellation is verified; all temporary test data/users
  were cleaned up.
- Final state after verification: 1 auth user (owner), 0 orders, 0 payments,
  0 assignments, 0 revisions, 0 deliverables, 0 audit test rows, 0 storage
  residue.

### Remaining / pending

- New designer accounts register at `/register` and are promoted from
  `/admin/designers`.
- Final legal copy for `/policies/terms` and `/policies/privacy` still to be
  supplied by the business.
- Manual browser check of admin designer management and audit log pages.

## UI/UX modernization

**Status: Complete (local verification passed; deployed with the latest push)**

### Added / changed

- Brand palette tokens in `app/globals.css`: charcoal (`brand-black`), warm
  off-white surface (`brand-surface`), mustard-gold (`brand-gold` /
  `brand-gold-light` / AA-safe `brand-gold-dark`), plus hero gradient, grain,
  grid-line, charcoal glow and footer-accent backgrounds.
- Motion and feedback utilities: hero entrance stagger, hover float/drift,
  IntersectionObserver scroll reveals (`components/ui/reveal.tsx`, reduced-motion
  safe), skeleton shimmer (`components/ui/skeleton.tsx` + `loading.tsx` for
  services, rate card and auth), gold nav underline, button press scale,
  card lift, and a thin gold route progress bar
  (`components/layout/route-progress.tsx`, Suspense-wrapped for Cache
  Components). Global `prefers-reduced-motion` rules in `app/globals.css`.
- Landing page overhaul in `app/(public)/page.tsx`:
  - Split hero with staggered copy and a three-image tilted mockup stack.
  - Client-types trust strip (Individuals, Churches, Businesses, Organisations).
  - Filterable "Selected Work" gallery with accessible lightbox
    (`components/portfolio/work-gallery.tsx`, `config/portfolio.ts`),
    initially shipped with six custom SVG sample mockups in `public/portfolio/`.
    Those dummy images and sample items were later removed in favour of the
    admin-managed, database-backed portfolio described below.
  - Grid-line "How It Works" with the Step 03 EFT-verification note.
  - Charcoal "Why JUMP GRAPHICS" band with the "eligible standard orders"
    revision clarification.
  - White CTA band with copyable email and prefilled WhatsApp inquiry.
- Header/footer shell:
  - `components/layout/site-header.tsx` + `header-nav.tsx` — active nav
    underline, mobile menu, and auth-aware "Client portal" / "My account" link
    (static fallback header inside Suspense).
  - `components/layout/site-footer.tsx` — charcoal footer, gold accent, legal
    naming updated to JUMP GRAPHICS, fixed copyright spacing, copyable email,
    prefilled WhatsApp.
  - `components/ui/copy-email-button.tsx` — clipboard with fallback and
    "Copied!" feedback; the contact email comes from `business_settings` (later
    updated to `jumpstudio11@gmail.com`).
- Public pages redesigned: `/services` (cards + single gold "Contact us" CTA),
  `/rate-card` (QR stable-URL note + gold "Order a design"), `/contact`
  (channel cards, copy email, prefilled WhatsApp), legal pages, `/login`,
  `/register`, and a branded `app/not-found.tsx` 404 page.
- Protected areas: `app/(protected)/admin/page.tsx` rewritten as a dashboard
  with one primary "Review orders" CTA plus permission-gated tool cards;
  account, orders and designer pages updated with eyebrows, skeletons and
  action-specific button labels. All forms now show inline pending labels
  ("Uploading slip…", "Saving service changes…", etc.), `aria-busy`, danger
  styling for destructive actions, and accessible hints/error states.
- Branding standardised to JUMP GRAPHICS (`config/brand.ts` removed the
  `JUMP STUDIO` parent); copy remains honest with no fabricated prices, stats,
  testimonials or turnaround claims.

### Verification

- `npm run lint`, `npx tsc --noEmit`, and `npm run build` all pass (28 routes).
- Local headless Chrome checks at 1280px and 375px across the home page,
  services, rate card, contact, login, register, legal pages and 404: no console
  or runtime errors, no horizontal overflow, images load, gallery filters and
  lightbox (Escape/focus/scroll lock) work, copy-email feedback works, WhatsApp
  links are prefilled, signed-out header shows "Client portal", and reduced
  motion disables animations.

## Landing catalog, brand logo and admin-managed portfolio

**Status: Code complete and locally verified; migration 0008 still needs to be applied before portfolio uploads work live.**

### Added / changed

- Contact email updated in Supabase (`business_settings.id = 1`) to
  `jumpstudio11@gmail.com`; public pages read the address from the database via
  `getBusinessSettings()` rather than hardcoding it. Migration 0008 also
  includes an idempotent conditional update from the old placeholder for fresh
  environments.
- Brand logo extracted from the supplied teal/blue geometric mark as
  `public/brand/logo.png` (512×512) and `app/icon.png` (256×256); deleted
  `app/favicon.ico`. Added `components/layout/brand-logo.tsx` and used it in
  the header, footer, hero fallback and empty-state card.
- Removed the six static dummy portfolio SVGs from `public/portfolio/` and the
  sample items from `config/portfolio.ts`; that file now only defines
  categories, tags, types and restrained category badge tints.
- Database-backed public gallery:
  - `lib/portfolio/get-portfolio-items.ts` loads active portfolio rows on the
    server (`"use cache"`, tag `portfolio`, `cacheLife("hours")`), resolves the
    public storage URL, and fails soft to an empty list so the homepage stays
    available before the migration is applied.
  - `app/(public)/page.tsx` loads the hero preview (1–3 real pieces, or the logo
    card when empty) and wraps the gallery in `Suspense` with
    `components/portfolio/work-gallery-skeleton.tsx`.
  - `components/portfolio/work-gallery.tsx`: honest "Portfolio coming soon"
    empty state until work is uploaded; All / Event Flyer / Church Graphics /
    Brand Identity filters; compact secondary tag row (`Sermon Packs`,
    `Print + Social`, `Fast Turnaround`) with per-tag counts; live project
    count; clear-filters and empty-filter states; distinct restrained category
    badge tints; framed `object-contain` images with loading skeleton and
    cached-image handling; hover lift; accessible Preview modal (focus trap,
    Escape, scroll lock, focus restore, labelled dialog) with gold "Order this
    style" CTA to `/services`.
- Admin portfolio management:
  - `app/(protected)/admin/portfolio/page.tsx` gated by `services.manage`, with
    upload form (`components/admin/portfolio-upload-form.tsx`), gallery list,
    visibility toggle and delete
    (`components/admin/portfolio-item-actions.tsx`), plus a missing-migration
    setup warning. Admin dashboard adds a permission-gated Portfolio tool.
  - Server actions in `lib/portfolio/actions.ts` validate with Zod, verify image
    format and dimensions with Sharp (PNG/JPG/WebP, 8 MB max, 12000 px max per
    side), upload to the public `portfolio` bucket, write
    `portfolio_items` through the user-scoped Supabase client (RLS enforced),
    record audit events, and invalidate the `portfolio` cache tag plus `/` and
    `/admin/portfolio`.
- `supabase/migrations/0008_portfolio.sql` (idempotent): `portfolio_items`
  table, active/sort index, `updated_at` trigger, RLS policies (public reads
  active rows; `services.manage` reads all and inserts/updates/deletes), public
  8 MB `portfolio` storage bucket limited to PNG/JPG/WebP, storage object
  policies for staff with `services.manage`, and the conditional old-email
  update.
- Landing polish: slow-drifting low-opacity ambient radial orbs behind the hero
  and CTA bands (transform/opacity only, disabled under reduced motion), ~2.8%
  grain overlay, 6-element 120ms-staggered hero entrance (~550ms ease-out),
  gold gradient nav underline, and verified scroll reveals. Mobile hero/CTA/menu
  actions keep Client portal, Rate Card and prefilled WhatsApp prominent with
  40px tap targets. Footer logo tile uses a light tile for contrast; footer
  email button never truncates; both Copy buttons show `Copied!` and fall back
  to selection copy when the async clipboard is blocked.
- `next.config.ts` allows Next Image to load Supabase public storage objects;
  `sharp` added as a direct dependency for upload validation.
- Business rules preserved: EFT-only first payment, proof upload claims payment
  only, `payments.verify` gates verification, two revision rounds per order
  snapshot, static QR destination `/rate-card`, no hosted QR menu, no card
  data, and no changes to frozen Milestone 0 files or `app/layout.tsx` font
  configuration.

### Verification

- `npm run lint`, `npx tsc --noEmit`, and `npm run build` all pass (29 routes
  including `/admin/portfolio`). The build log prints the expected fail-soft
  "Could not find the table `public.portfolio_items`" message until migration
  0008 is applied.
- Local production headless Chrome suite: **40/40 checks passed** — scroll
  reveals start hidden off-screen and all 13 desktop reveals (plus mobile
  reveals) become visible after scrolling; hero stagger timing; drifting orbs;
  grain; nav underline; progress bar; loaded header/footer logos and favicon;
  no dummy portfolio images; empty-state gallery; EFT verification note;
  revision-round detail; new email from DB and no old email; untruncated
  footer email; both Copy buttons plus clipboard fallback; no 375px horizontal
  overflow; 40px mobile actions; mobile menu Rate Card/Client portal/prefilled
  WhatsApp; reduced-motion disabling; all public pages load without console
  errors; signed-out `/admin/portfolio` redirects to login; logo/icon assets
  return 200.
- Temporary local preview route (not committed) exercised the populated
  catalog with four fixture items: **19/19 checks passed** — live count,
  category and tag filters, per-tag counts, combined empty-filter state, clear
  filters, distinct badge tints, no clipped text, contained images with
  skeleton removal, accessible Preview modal (focus trap, Escape, scroll lock,
  close and focus restore), Order this style link to `/services`, mobile modal
  fitting 375×812, and no console/runtime errors.

### Remaining / pending

- **Apply `supabase/migrations/0008_portfolio.sql` in the Supabase SQL Editor**
  (project ref `zlodxfrbklbqubjdlufs`). Local environment has no database
  password/access token/DDL path. Until applied:
  - `/admin/portfolio` shows a "Portfolio setup required" warning and disables
    uploading.
  - The homepage shows the empty "Portfolio coming soon" state.
  - After applying, reload `/admin/portfolio` and upload the first piece; the
    upload action invalidates the `portfolio` cache and refreshes the homepage.
- Owner login browser check for `/admin/portfolio` (owner password is not
  available in local environment).

## Deployment

**Live URL:** https://jump-graphics.vercel.app/

- Production walkthrough against the Vercel deployment passed with no console or
  runtime errors: public pages (home, services with 33 active services and no
  Restaurant Menu Package, rate card, contact, login, register, legal
  placeholders), protected-route redirects for `/account`, `/admin`, and
  `/designer`, owner sign-in and account page, order intake, all admin pages
  (orders, designers, services, messages, settings, audit), role-gated designer
  workspace access denial for non-designers, and sign-out.
- Fixed default `Create Next App` metadata by setting JUMP GRAPHICS metadata in
  `app/layout.tsx` and per-page metadata for home, services, rate card, and
  contact.
- The custom domain `jump-graphics.app` is not configured; the site currently
  runs on the `jump-graphics.vercel.app` domain. Supabase Auth Site URL and
  Redirect URLs should match the active domain.

## Existing app baseline

The App Router lives at the project root in `app/`. `app/layout.tsx` remains the
root layout with the Geist font configuration and has not been replaced.
`app/globals.css` now holds the JUMP GRAPHICS Tailwind v4 theme.
