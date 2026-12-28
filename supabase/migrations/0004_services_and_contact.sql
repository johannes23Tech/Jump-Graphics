-- Milestone 4: services catalogue and public contact messages.

-- ---------------------------------------------------------------------------
-- Services / rate card
-- ---------------------------------------------------------------------------

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null,
  price_cents integer not null check (price_cents >= 0),
  revisions_included smallint not null default 2
    check (revisions_included >= 0 and revisions_included <= 50),
  is_active boolean not null default true,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index services_active_sort_idx
  on public.services (is_active, sort_order, name);

create trigger services_set_updated_at
before update on public.services
for each row
execute function public.set_updated_at();

alter table public.services enable row level security;

revoke all on table public.services from public, anon, authenticated;

-- Public visitors can read active services. Authenticated staff with
-- services.manage can also read inactive services (second policy below).
grant select on table public.services to anon, authenticated;
grant insert, update on table public.services to authenticated;

create policy services_select_active_public
on public.services
for select
to anon, authenticated
using (is_active);

create policy services_select_manage_all
on public.services
for select
to authenticated
using (public.current_user_has_permission('services.manage'));

create policy services_insert_manage
on public.services
for insert
to authenticated
with check (public.current_user_has_permission('services.manage'));

create policy services_update_manage
on public.services
for update
to authenticated
using (public.current_user_has_permission('services.manage'))
with check (public.current_user_has_permission('services.manage'));

grant all on table public.services to service_role;

-- ---------------------------------------------------------------------------
-- Contact messages
-- ---------------------------------------------------------------------------

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  message text not null,
  created_at timestamptz not null default now()
);

create index contact_messages_created_at_idx
  on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;

revoke all on table public.contact_messages from public, anon, authenticated;

-- Anyone may submit a contact message; only staff with orders.manage may
-- read them. No API update or delete access is provided.
grant insert on table public.contact_messages to anon, authenticated;
grant select on table public.contact_messages to authenticated;

create policy contact_messages_insert_public
on public.contact_messages
for insert
to anon, authenticated
with check (true);

create policy contact_messages_select_orders_manage
on public.contact_messages
for select
to authenticated
using (public.current_user_has_permission('orders.manage'));

grant all on table public.contact_messages to service_role;
