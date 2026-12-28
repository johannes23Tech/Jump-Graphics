-- Milestone 6: designer assignments, order fulfilment, deliverables, and
-- revision rounds.
--
-- Designers only access orders explicitly assigned to them, and never receive
-- administrative management permissions or payment verification rights.
-- Revisions are limited per order by the order's snapshotted
-- revisions_included value (two rounds for eligible standard orders).

-- ---------------------------------------------------------------------------
-- Role helper
-- ---------------------------------------------------------------------------

-- Used by assignment policies so a caller with orders.manage can only assign
-- users who actually hold the designer role, without needing to read other
-- users' user_roles rows through RLS.
create or replace function public.user_has_role(p_user_id uuid, p_role_code text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles as ur
    join public.roles as r on r.id = ur.role_id
    where ur.user_id = p_user_id
      and r.code = p_role_code
  );
$$;

revoke all on function public.user_has_role(uuid, text) from public, anon;
grant execute on function public.user_has_role(uuid, text)
  to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Designer assignments
-- ---------------------------------------------------------------------------

create table public.order_assignments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  designer_id uuid not null references public.profiles (id) on delete restrict,
  assigned_by uuid not null default auth.uid()
    references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  unique (order_id, designer_id)
);

create index order_assignments_designer_idx
  on public.order_assignments (designer_id, created_at desc);

create index order_assignments_order_idx
  on public.order_assignments (order_id);

alter table public.order_assignments enable row level security;

revoke all on table public.order_assignments from public, anon, authenticated;

grant select, insert, delete on table public.order_assignments to authenticated;
grant all on table public.order_assignments to service_role;

create policy order_assignments_select_own_or_staff
on public.order_assignments
for select
to authenticated
using (
  designer_id = (select auth.uid())
  or public.current_user_has_permission('orders.manage')
);

create policy order_assignments_insert_orders_manage
on public.order_assignments
for insert
to authenticated
with check (
  public.current_user_has_permission('orders.manage')
  and public.user_has_role(designer_id, 'designer')
  and exists (
    select 1
    from public.orders as o
    where o.id = order_id
      and o.status in ('awaiting_payment', 'in_progress', 'delivered')
  )
);

create policy order_assignments_delete_orders_manage
on public.order_assignments
for delete
to authenticated
using (public.current_user_has_permission('orders.manage'));

-- Security-definer helper used by order, deliverable, revision, and storage
-- policies so an assigned designer can read only their assigned work.
create or replace function public.is_assigned_to_order(p_order_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.order_assignments as oa
    where oa.order_id = p_order_id
      and oa.designer_id = (select auth.uid())
      and public.user_has_role((select auth.uid()), 'designer')
  );
$$;

revoke all on function public.is_assigned_to_order(uuid) from public, anon;
grant execute on function public.is_assigned_to_order(uuid)
  to authenticated, service_role;

-- Designers may read only orders explicitly assigned to them.
create policy orders_select_assigned_designer
on public.orders
for select
to authenticated
using (public.is_assigned_to_order(id));

-- ---------------------------------------------------------------------------
-- Revision requests
-- ---------------------------------------------------------------------------

create table public.order_revisions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  requested_by uuid not null default auth.uid()
    references public.profiles (id) on delete restrict,
  message text not null check (char_length(message) between 5 and 3000),
  resolved_at timestamptz,
  resolved_by uuid references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now()
);

create index order_revisions_order_idx
  on public.order_revisions (order_id, created_at desc);

alter table public.order_revisions enable row level security;

revoke all on table public.order_revisions from public, anon, authenticated;

-- Revisions are created and resolved only through the functions below.
grant select on table public.order_revisions to authenticated;
grant all on table public.order_revisions to service_role;

create policy order_revisions_select_authorized
on public.order_revisions
for select
to authenticated
using (
  exists (
    select 1
    from public.orders as o
    where o.id = order_id
      and (
        o.customer_id = (select auth.uid())
        or public.is_assigned_to_order(o.id)
        or public.current_user_has_permission('orders.manage')
        or public.current_user_has_permission('payments.verify')
      )
  )
);

-- ---------------------------------------------------------------------------
-- Deliverables
-- ---------------------------------------------------------------------------

create table public.order_deliverables (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  uploaded_by uuid not null default auth.uid()
    references public.profiles (id) on delete restrict,
  file_path text not null,
  file_name text not null check (char_length(file_name) between 1 and 255),
  file_size integer not null check (file_size > 0),
  mime_type text not null,
  note text,
  created_at timestamptz not null default now()
);

create index order_deliverables_order_idx
  on public.order_deliverables (order_id, created_at desc);

alter table public.order_deliverables enable row level security;

revoke all on table public.order_deliverables from public, anon, authenticated;

grant select, insert on table public.order_deliverables to authenticated;
grant all on table public.order_deliverables to service_role;

create policy order_deliverables_select_authorized
on public.order_deliverables
for select
to authenticated
using (
  exists (
    select 1
    from public.orders as o
    where o.id = order_id
      and (
        o.customer_id = (select auth.uid())
        or public.is_assigned_to_order(o.id)
        or public.current_user_has_permission('orders.manage')
        or public.current_user_has_permission('payments.verify')
      )
  )
);

create policy order_deliverables_insert_assigned_designer
on public.order_deliverables
for insert
to authenticated
with check (
  uploaded_by = (select auth.uid())
  and public.is_assigned_to_order(order_id)
  and exists (
    select 1
    from public.orders as o
    where o.id = order_id
      and o.status = 'in_progress'
  )
  and left(file_path, char_length(order_id::text) + 1) = order_id::text || '/'
);

-- ---------------------------------------------------------------------------
-- Fulfilment functions
-- ---------------------------------------------------------------------------

create or replace function public.request_order_revision(
  p_order_id uuid,
  p_message text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_customer_id uuid;
  v_status text;
  v_revisions_included smallint;
  v_message text;
  v_used integer;
begin
  if (select auth.uid()) is null then
    raise exception 'You must be signed in.' using errcode = '42501';
  end if;

  v_message := btrim(coalesce(p_message, ''));

  if char_length(v_message) < 5 or char_length(v_message) > 3000 then
    raise exception 'Describe the revision in 5 to 3000 characters.'
      using errcode = '22023';
  end if;

  select o.customer_id, o.status, o.revisions_included
    into v_customer_id, v_status, v_revisions_included
  from public.orders as o
  where o.id = p_order_id
  for update;

  if v_customer_id is null or v_customer_id <> (select auth.uid()) then
    raise exception 'Order not found.' using errcode = 'P0002';
  end if;

  if v_status <> 'delivered' then
    raise exception 'Only delivered orders can be revised.'
      using errcode = '22023';
  end if;

  select count(*)
    into v_used
  from public.order_revisions as r
  where r.order_id = p_order_id;

  if v_used >= v_revisions_included then
    raise exception 'No revision rounds remaining for this order.'
      using errcode = '22023';
  end if;

  insert into public.order_revisions (order_id, requested_by, message)
  values (p_order_id, (select auth.uid()), v_message);

  update public.orders
  set status = 'in_progress'
  where id = p_order_id;
end;
$$;

revoke all on function public.request_order_revision(uuid, text) from public, anon;
grant execute on function public.request_order_revision(uuid, text)
  to authenticated, service_role;

create or replace function public.accept_order_delivery(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_customer_id uuid;
  v_status text;
begin
  if (select auth.uid()) is null then
    raise exception 'You must be signed in.' using errcode = '42501';
  end if;

  select o.customer_id, o.status
    into v_customer_id, v_status
  from public.orders as o
  where o.id = p_order_id
  for update;

  if v_customer_id is null or v_customer_id <> (select auth.uid()) then
    raise exception 'Order not found.' using errcode = 'P0002';
  end if;

  if v_status <> 'delivered' then
    raise exception 'Only delivered orders can be accepted.'
      using errcode = '22023';
  end if;

  update public.orders
  set status = 'completed'
  where id = p_order_id;
end;
$$;

revoke all on function public.accept_order_delivery(uuid) from public, anon;
grant execute on function public.accept_order_delivery(uuid)
  to authenticated, service_role;

create or replace function public.mark_order_delivered(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
  v_has_manage boolean;
  v_assigned boolean;
begin
  if (select auth.uid()) is null then
    raise exception 'You must be signed in.' using errcode = '42501';
  end if;

  v_has_manage := public.current_user_has_permission('orders.manage');
  v_assigned := public.is_assigned_to_order(p_order_id);

  if not v_has_manage and not v_assigned then
    raise exception 'You do not have permission to update this order.'
      using errcode = '42501';
  end if;

  select o.status
    into v_status
  from public.orders as o
  where o.id = p_order_id
  for update;

  if v_status is null then
    raise exception 'Order not found.' using errcode = 'P0002';
  end if;

  if v_status <> 'in_progress' then
    raise exception 'Only in-progress orders can be marked delivered.'
      using errcode = '22023';
  end if;

  if not exists (
    select 1
    from public.order_deliverables as d
    where d.order_id = p_order_id
  ) then
    raise exception 'Upload at least one deliverable before marking the order delivered.'
      using errcode = '22023';
  end if;

  update public.order_revisions
  set resolved_at = now(),
      resolved_by = (select auth.uid())
  where order_id = p_order_id
    and resolved_at is null;

  update public.orders
  set status = 'delivered'
  where id = p_order_id;
end;
$$;

revoke all on function public.mark_order_delivered(uuid) from public, anon;
grant execute on function public.mark_order_delivered(uuid)
  to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Private storage bucket for order deliverables
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'order-deliverables',
  'order-deliverables',
  false,
  10485760,
  array['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'application/zip']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Path convention: <order_id>/<random>.<ext>. Only a designer assigned to the
-- order may upload while the order is in progress.
create policy order_deliverables_storage_insert_assigned_designer
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'order-deliverables'
  and exists (
    select 1
    from public.order_assignments as oa
    where oa.order_id::text = (storage.foldername(name))[1]
      and oa.designer_id = (select auth.uid())
      and exists (
        select 1
        from public.orders as o
        where o.id = oa.order_id
          and o.status = 'in_progress'
      )
  )
);

create policy order_deliverables_storage_select_authorized
on storage.objects
for select
to authenticated
using (
  bucket_id = 'order-deliverables'
  and exists (
    select 1
    from public.orders as o
    where o.id::text = (storage.foldername(name))[1]
      and (
        o.customer_id = (select auth.uid())
        or public.is_assigned_to_order(o.id)
        or public.current_user_has_permission('orders.manage')
        or public.current_user_has_permission('payments.verify')
      )
  )
);

-- Allow an assigned designer to clean up an uploaded object only if no
-- deliverable row references it (for example, when the insert failed).
create policy order_deliverables_storage_delete_orphan
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'order-deliverables'
  and exists (
    select 1
    from public.order_assignments as oa
    where oa.order_id::text = (storage.foldername(name))[1]
      and oa.designer_id = (select auth.uid())
  )
  and not exists (
    select 1
    from public.order_deliverables as d
    where d.file_path = name
  )
);
