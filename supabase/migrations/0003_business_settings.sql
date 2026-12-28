-- Milestone 3: business contact settings.
-- Single-row table (id = 1) holding the public-facing contact details.

create table public.business_settings (
  id smallint primary key default 1 check (id = 1),
  phone text not null,
  phone_e164 text not null,
  email text not null,
  whatsapp text not null,
  instagram text not null,
  instagram_url text not null,
  updated_at timestamptz not null default now()
);

insert into public.business_settings (
  id,
  phone,
  phone_e164,
  email,
  whatsapp,
  instagram,
  instagram_url
)
values (
  1,
  '+27 82 641 9578',
  '27826419578',
  'hello@jumpstudio.co.za',
  '27826419578',
  '@jump_studio_23',
  'https://instagram.com/jump_studio_23'
)
on conflict (id) do nothing;

alter table public.business_settings enable row level security;

revoke all on table public.business_settings from public, anon, authenticated;

-- Public pages read these contact details without signing in.
grant select on table public.business_settings to anon, authenticated;

-- Authenticated users may attempt updates; the RLS policy below restricts
-- writes to callers with settings.manage.
grant update on table public.business_settings to authenticated;

create policy business_settings_select_public
on public.business_settings
for select
to anon, authenticated
using (true);

create policy business_settings_update_settings_manage
on public.business_settings
for update
to authenticated
using (public.current_user_has_permission('settings.manage'))
with check (public.current_user_has_permission('settings.manage'));

create trigger business_settings_set_updated_at
before update on public.business_settings
for each row
execute function public.set_updated_at();

grant all on table public.business_settings to service_role;
