-- Milestone 0: identity, RBAC, and audit foundation.
-- Scope: profiles, roles, permissions, role_permissions, user_roles, audit_logs.
-- No orders, payments, services, or billing tables are created here.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.roles (
  id smallint primary key,
  code text not null unique,
  name text not null
);

create table public.permissions (
  id smallint primary key,
  code text not null unique,
  description text
);

create table public.role_permissions (
  role_id smallint not null references public.roles (id) on delete cascade,
  permission_id smallint not null references public.permissions (id) on delete cascade,
  primary key (role_id, permission_id)
);

create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role_id smallint not null references public.roles (id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (user_id, role_id)
);

create table public.audit_logs (
  id bigserial primary key,
  actor_user_id uuid null,
  action text not null,
  entity_type text not null,
  entity_id uuid null,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index user_roles_role_id_idx on public.user_roles (role_id);
create index role_permissions_permission_id_idx on public.role_permissions (permission_id);
create index audit_logs_actor_user_id_idx on public.audit_logs (actor_user_id);
create index audit_logs_created_at_idx on public.audit_logs (created_at desc);
create index audit_logs_entity_idx on public.audit_logs (entity_type, entity_id);

-- ---------------------------------------------------------------------------
-- Reference data: roles, permissions, and role mappings only.
-- No customer, order, payment, or other production data is seeded.
-- ---------------------------------------------------------------------------

insert into public.roles (id, code, name)
values
  (1, 'customer', 'Customer'),
  (2, 'designer', 'Designer'),
  (3, 'admin', 'Admin'),
  (4, 'owner', 'Owner')
on conflict (id) do nothing;

insert into public.permissions (id, code, description)
values
  (1, 'payments.verify', 'Verify submitted payments'),
  (2, 'orders.manage', 'Manage orders'),
  (3, 'designers.manage', 'Manage designers'),
  (4, 'services.manage', 'Manage services'),
  (5, 'billing.manage', 'Manage billing'),
  (6, 'settings.manage', 'Manage settings'),
  (7, 'audit.read', 'Read audit logs')
on conflict (id) do nothing;

-- customer and designer intentionally receive no administrative permissions.
insert into public.role_permissions (role_id, permission_id)
values
  -- admin: payments.verify, orders.manage, designers.manage, services.manage, audit.read
  (3, 1),
  (3, 2),
  (3, 3),
  (3, 4),
  (3, 7),
  -- owner: all permissions
  (4, 1),
  (4, 2),
  (4, 3),
  (4, 4),
  (4, 5),
  (4, 6),
  (4, 7)
on conflict (role_id, permission_id) do nothing;

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------

create or replace function public.current_user_has_role(role_code text)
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
    where ur.user_id = (select auth.uid())
      and r.code = role_code
  );
$$;

create or replace function public.current_user_has_permission(permission_code text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles as ur
    join public.role_permissions as rp on rp.role_id = ur.role_id
    join public.permissions as p on p.id = rp.permission_id
    where ur.user_id = (select auth.uid())
      and p.code = permission_code
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

revoke all on function public.current_user_has_role(text) from public, anon;
revoke all on function public.current_user_has_permission(text) from public, anon;
revoke all on function public.set_updated_at() from public, anon, authenticated;

grant execute on function public.current_user_has_role(text) to authenticated, service_role;
grant execute on function public.current_user_has_permission(text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.role_permissions enable row level security;
alter table public.user_roles enable row level security;
alter table public.audit_logs enable row level security;

-- profiles: a user may select and update only their own profile.
create policy profiles_select_own
on public.profiles
for select
to authenticated
using ((select auth.uid()) = id);

create policy profiles_update_own
on public.profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

-- roles, permissions, role_permissions: readable by authenticated users only.
-- No API write policies or write grants are provided.
create policy roles_select_authenticated
on public.roles
for select
to authenticated
using (true);

create policy permissions_select_authenticated
on public.permissions
for select
to authenticated
using (true);

create policy role_permissions_select_authenticated
on public.role_permissions
for select
to authenticated
using (true);

-- user_roles: a user may select only their own role assignments.
-- No API write policies or write grants are provided.
create policy user_roles_select_own
on public.user_roles
for select
to authenticated
using (user_id = (select auth.uid()));

-- audit_logs: authenticated users may append entries; only users with
-- audit.read may select them. No API update/delete access is provided.
create policy audit_logs_insert_authenticated
on public.audit_logs
for insert
to authenticated
with check (true);

create policy audit_logs_select_with_permission
on public.audit_logs
for select
to authenticated
using (public.current_user_has_permission('audit.read'));

-- ---------------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------------

revoke all on table
  public.profiles,
  public.roles,
  public.permissions,
  public.role_permissions,
  public.user_roles,
  public.audit_logs
from public, anon, authenticated;

revoke all on sequence public.audit_logs_id_seq from public, anon, authenticated;

-- User-scoped API access (still filtered by the RLS policies above).
grant select, update on table public.profiles to authenticated;
grant select on table public.roles to authenticated;
grant select on table public.permissions to authenticated;
grant select on table public.role_permissions to authenticated;
grant select on table public.user_roles to authenticated;
grant select, insert on table public.audit_logs to authenticated;
grant usage on sequence public.audit_logs_id_seq to authenticated;

-- Service-role access for trusted server/admin operations. The admin client
-- bypasses RLS, so server code must enforce authorization before using it.
grant all on table
  public.profiles,
  public.roles,
  public.permissions,
  public.role_permissions,
  public.user_roles,
  public.audit_logs
to service_role;

grant all on sequence public.audit_logs_id_seq to service_role;
