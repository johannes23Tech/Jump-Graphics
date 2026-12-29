-- Milestone 8: admin-managed portfolio for the public Selected Work gallery.
--
-- The homepage gallery previously showed static illustrative SVGs. Those have
-- been removed; portfolio items are now uploaded and managed by staff with the
-- services.manage permission. Images live in a public storage bucket so the
-- landing page can display them directly. Only image metadata is stored in
-- the table.

-- ---------------------------------------------------------------------------
-- Portfolio items
-- ---------------------------------------------------------------------------

create table if not exists public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 90),
  category text not null
    check (category in ('Event Flyer', 'Church Graphics', 'Brand Identity')),
  summary text not null check (char_length(summary) between 1 and 240),
  alt_text text not null check (char_length(alt_text) between 1 and 240),
  image_path text not null,
  image_width integer not null check (image_width > 0 and image_width <= 12000),
  image_height integer not null check (image_height > 0 and image_height <= 12000),
  tags text[] not null default '{}'::text[]
    check (
      tags <@ array['Sermon Packs', 'Print + Social', 'Fast Turnaround']::text[]
    ),
  is_active boolean not null default true,
  sort_order integer not null default 0
    check (sort_order >= 0 and sort_order <= 10000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists portfolio_items_active_sort_idx
  on public.portfolio_items (is_active, sort_order, created_at desc);

drop trigger if exists portfolio_items_set_updated_at on public.portfolio_items;
create trigger portfolio_items_set_updated_at
before update on public.portfolio_items
for each row
execute function public.set_updated_at();

alter table public.portfolio_items enable row level security;

revoke all on table public.portfolio_items from public, anon, authenticated;

-- Public visitors can read active portfolio items. Staff with services.manage
-- can read all rows (including inactive ones) and create, update or delete.
grant select on table public.portfolio_items to anon, authenticated;
grant insert, update, delete on table public.portfolio_items to authenticated;
grant all on table public.portfolio_items to service_role;

drop policy if exists portfolio_items_select_active_public
  on public.portfolio_items;
create policy portfolio_items_select_active_public
on public.portfolio_items
for select
to anon, authenticated
using (is_active);

drop policy if exists portfolio_items_select_manage_all
  on public.portfolio_items;
create policy portfolio_items_select_manage_all
on public.portfolio_items
for select
to authenticated
using (public.current_user_has_permission('services.manage'));

drop policy if exists portfolio_items_insert_manage
  on public.portfolio_items;
create policy portfolio_items_insert_manage
on public.portfolio_items
for insert
to authenticated
with check (public.current_user_has_permission('services.manage'));

drop policy if exists portfolio_items_update_manage
  on public.portfolio_items;
create policy portfolio_items_update_manage
on public.portfolio_items
for update
to authenticated
using (public.current_user_has_permission('services.manage'))
with check (public.current_user_has_permission('services.manage'));

drop policy if exists portfolio_items_delete_manage
  on public.portfolio_items;
create policy portfolio_items_delete_manage
on public.portfolio_items
for delete
to authenticated
using (public.current_user_has_permission('services.manage'));

-- ---------------------------------------------------------------------------
-- Public storage bucket for portfolio images
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio',
  'portfolio',
  true,
  8388608,
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Public bucket URLs are served without a SELECT policy. Object management
-- through the storage API is restricted to staff with services.manage.
drop policy if exists portfolio_storage_select_manage on storage.objects;
create policy portfolio_storage_select_manage
on storage.objects
for select
to authenticated
using (
  bucket_id = 'portfolio'
  and public.current_user_has_permission('services.manage')
);

drop policy if exists portfolio_storage_insert_manage on storage.objects;
create policy portfolio_storage_insert_manage
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'portfolio'
  and public.current_user_has_permission('services.manage')
);

drop policy if exists portfolio_storage_update_manage on storage.objects;
create policy portfolio_storage_update_manage
on storage.objects
for update
to authenticated
using (
  bucket_id = 'portfolio'
  and public.current_user_has_permission('services.manage')
)
with check (
  bucket_id = 'portfolio'
  and public.current_user_has_permission('services.manage')
);

drop policy if exists portfolio_storage_delete_manage on storage.objects;
create policy portfolio_storage_delete_manage
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'portfolio'
  and public.current_user_has_permission('services.manage')
);

-- ---------------------------------------------------------------------------
-- Contact email update
-- ---------------------------------------------------------------------------

-- Replace the old placeholder address only; later admin edits are preserved
-- if this migration is ever re-run.
update public.business_settings
set email = 'jumpstudio11@gmail.com'
where id = 1
  and email = 'hello@jumpstudio.co.za';
