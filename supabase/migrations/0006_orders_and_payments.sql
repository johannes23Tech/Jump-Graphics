-- Milestone 5: orders and EFT payment flow.
--
-- EFT is the first (and currently only) payment method. Submitting proof of
-- payment creates a 'submitted' payment claim only; it never marks an order
-- paid. Only public.review_payment(), callable by users with payments.verify,
-- can mark a payment verified and move the order to 'in_progress'.

-- ---------------------------------------------------------------------------
-- Staff access to customer profiles for order/payment handling
-- ---------------------------------------------------------------------------

create policy profiles_select_order_staff
on public.profiles
for select
to authenticated
using (
  public.current_user_has_permission('orders.manage')
  or public.current_user_has_permission('payments.verify')
);

-- ---------------------------------------------------------------------------
-- EFT payment details (single row, authenticated-only read)
-- ---------------------------------------------------------------------------

create table public.payment_settings (
  id smallint primary key default 1 check (id = 1),
  bank_name text,
  account_name text,
  account_number text,
  branch_code text,
  updated_at timestamptz not null default now()
);

insert into public.payment_settings (id)
values (1)
on conflict (id) do nothing;

create trigger payment_settings_set_updated_at
before update on public.payment_settings
for each row
execute function public.set_updated_at();

alter table public.payment_settings enable row level security;

revoke all on table public.payment_settings from public, anon, authenticated;

-- Signed-in customers need the EFT details to pay; anonymous visitors cannot
-- read this table. Only settings.manage may update it.
grant select, update on table public.payment_settings to authenticated;

create policy payment_settings_select_authenticated
on public.payment_settings
for select
to authenticated
using (true);

create policy payment_settings_update_settings_manage
on public.payment_settings
for update
to authenticated
using (public.current_user_has_permission('settings.manage'))
with check (public.current_user_has_permission('settings.manage'));

grant all on table public.payment_settings to service_role;

-- ---------------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------------

create sequence public.order_number_seq;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid not null references public.profiles (id) on delete restrict,
  service_id uuid not null references public.services (id) on delete restrict,
  service_name text not null,
  unit_price_cents integer not null check (unit_price_cents >= 0),
  quantity integer not null default 1 check (quantity >= 1 and quantity <= 100),
  total_cents integer not null check (total_cents >= 0),
  brief text not null check (char_length(brief) between 10 and 5000),
  deadline date,
  revisions_included smallint not null default 2
    check (revisions_included >= 0 and revisions_included <= 50),
  status text not null default 'awaiting_payment'
    check (status in (
      'awaiting_payment',
      'in_progress',
      'delivered',
      'completed',
      'cancelled'
    )),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index orders_customer_id_idx
  on public.orders (customer_id, created_at desc);

create index orders_status_idx
  on public.orders (status, created_at desc);

create index orders_created_at_idx
  on public.orders (created_at desc);

create or replace function public.set_order_number()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.order_number is null or btrim(new.order_number) = '' then
    new.order_number := 'JG-' || to_char(now(), 'YYYY') || '-' ||
      lpad(nextval('public.order_number_seq')::text, 5, '0');
  end if;

  return new;
end;
$$;

revoke all on function public.set_order_number() from public, anon, authenticated;
grant execute on function public.set_order_number() to service_role;

create trigger orders_set_order_number
before insert on public.orders
for each row
execute function public.set_order_number();

create trigger orders_set_updated_at
before update on public.orders
for each row
execute function public.set_updated_at();

revoke all on sequence public.order_number_seq from public, anon, authenticated;
grant all on sequence public.order_number_seq to service_role;

alter table public.orders enable row level security;

revoke all on table public.orders from public, anon, authenticated;

grant select, insert, update on table public.orders to authenticated;

create policy orders_select_own_or_staff
on public.orders
for select
to authenticated
using (
  customer_id = (select auth.uid())
  or public.current_user_has_permission('orders.manage')
  or public.current_user_has_permission('payments.verify')
);

-- Customers may create orders only for themselves, at the current active
-- service price and snapshot values, and only in the initial status.
create policy orders_insert_own
on public.orders
for insert
to authenticated
with check (
  customer_id = (select auth.uid())
  and status = 'awaiting_payment'
  and total_cents = unit_price_cents * quantity
  and exists (
    select 1
    from public.services as s
    where s.id = service_id
      and s.is_active
      and s.name = service_name
      and s.price_cents = unit_price_cents
      and s.revisions_included = revisions_included
  )
);

create policy orders_update_manage
on public.orders
for update
to authenticated
using (public.current_user_has_permission('orders.manage'))
with check (public.current_user_has_permission('orders.manage'));

grant all on table public.orders to service_role;

-- ---------------------------------------------------------------------------
-- Payments (EFT proof of payment)
-- ---------------------------------------------------------------------------

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  submitted_by uuid not null default auth.uid()
    references public.profiles (id) on delete restrict,
  amount_cents integer not null check (amount_cents > 0),
  method text not null default 'eft' check (method = 'eft'),
  reference text not null check (char_length(reference) between 2 and 120),
  proof_path text not null,
  status text not null default 'submitted'
    check (status in ('submitted', 'verified', 'rejected')),
  review_note text,
  reviewed_by uuid references public.profiles (id) on delete restrict,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint payments_review_fields_check check (
    (status = 'submitted' and reviewed_by is null and reviewed_at is null)
    or (status in ('verified', 'rejected') and reviewed_by is not null and reviewed_at is not null)
  )
);

create index payments_order_id_idx
  on public.payments (order_id, created_at desc);

-- Only one payment claim may be awaiting review per order at a time.
create unique index payments_one_submitted_per_order_idx
  on public.payments (order_id)
  where status = 'submitted';

create trigger payments_set_updated_at
before update on public.payments
for each row
execute function public.set_updated_at();

alter table public.payments enable row level security;

revoke all on table public.payments from public, anon, authenticated;

-- No direct update or delete grants: review happens only through
-- public.review_payment() below.
grant select, insert on table public.payments to authenticated;

create policy payments_select_own_or_staff
on public.payments
for select
to authenticated
using (
  exists (
    select 1
    from public.orders as o
    where o.id = order_id
      and o.customer_id = (select auth.uid())
  )
  or public.current_user_has_permission('payments.verify')
  or public.current_user_has_permission('orders.manage')
);

create policy payments_insert_own_awaiting_order
on public.payments
for insert
to authenticated
with check (
  submitted_by = (select auth.uid())
  and method = 'eft'
  and status = 'submitted'
  and reviewed_by is null
  and reviewed_at is null
  and exists (
    select 1
    from public.orders as o
    where o.id = order_id
      and o.customer_id = (select auth.uid())
      and o.status = 'awaiting_payment'
  )
);

grant all on table public.payments to service_role;

-- ---------------------------------------------------------------------------
-- Payment review (payments.verify only)
-- ---------------------------------------------------------------------------

create or replace function public.review_payment(
  p_payment_id uuid,
  p_decision text,
  p_note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id uuid;
  v_status text;
  v_note text;
begin
  if not public.current_user_has_permission('payments.verify') then
    raise exception 'You do not have permission to verify payments.'
      using errcode = '42501';
  end if;

  if p_decision not in ('verified', 'rejected') then
    raise exception 'Invalid payment decision.'
      using errcode = '22023';
  end if;

  v_note := nullif(btrim(coalesce(p_note, '')), '');

  select p.order_id, p.status
    into v_order_id, v_status
  from public.payments as p
  where p.id = p_payment_id
  for update;

  if v_order_id is null then
    raise exception 'Payment not found.'
      using errcode = 'P0002';
  end if;

  if v_status <> 'submitted' then
    raise exception 'This payment has already been reviewed.'
      using errcode = '22023';
  end if;

  update public.payments
  set status = p_decision,
      reviewed_by = (select auth.uid()),
      reviewed_at = now(),
      review_note = v_note
  where id = p_payment_id;

  if p_decision = 'verified' then
    update public.orders
    set status = 'in_progress'
    where id = v_order_id
      and status = 'awaiting_payment';
  end if;
end;
$$;

revoke all on function public.review_payment(uuid, text, text) from public, anon;
grant execute on function public.review_payment(uuid, text, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Private storage bucket for EFT proof of payment files
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'payment-proofs',
  'payment-proofs',
  false,
  5242880,
  array['image/png', 'image/jpeg', 'application/pdf']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Path convention: <order_id>/<random>.<ext>. Customers may upload only to
-- their own order while it is awaiting payment.
create policy payment_proofs_insert_own_order
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'payment-proofs'
  and exists (
    select 1
    from public.orders as o
    where o.id::text = (storage.foldername(name))[1]
      and o.customer_id = (select auth.uid())
      and o.status = 'awaiting_payment'
  )
);

create policy payment_proofs_select_authorized
on storage.objects
for select
to authenticated
using (
  bucket_id = 'payment-proofs'
  and (
    exists (
      select 1
      from public.orders as o
      where o.id::text = (storage.foldername(name))[1]
        and o.customer_id = (select auth.uid())
    )
    or public.current_user_has_permission('payments.verify')
    or public.current_user_has_permission('orders.manage')
  )
);

-- Allow a customer to clean up an uploaded object only if no payment row
-- references it (for example, when a payment insert failed).
create policy payment_proofs_delete_own_orphan
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'payment-proofs'
  and exists (
    select 1
    from public.orders as o
    where o.id::text = (storage.foldername(name))[1]
      and o.customer_id = (select auth.uid())
  )
  and not exists (
    select 1
    from public.payments as p
    where p.proof_path = name
  )
);
