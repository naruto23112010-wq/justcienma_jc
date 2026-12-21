-- JustCinema custom media library
-- Run once in Supabase SQL Editor. Stores metadata and external playback URLs only.

create table if not exists public.jc_custom_media (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  category text not null default 'movie' check (category in ('movie','series','cartoon','anime','other')),
  poster_url text,
  description text not null default '',
  sources jsonb not null default '[]'::jsonb check (jsonb_typeof(sources) = 'array'),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists jc_custom_media_published_created_idx
  on public.jc_custom_media (is_published, created_at desc);

alter table public.jc_custom_media enable row level security;
grant select on public.jc_custom_media to anon, authenticated;
grant insert, update, delete on public.jc_custom_media to authenticated;

grant usage on schema public to anon, authenticated;

drop policy if exists "Public read published custom media" on public.jc_custom_media;
drop policy if exists "Authenticated read custom media" on public.jc_custom_media;

create policy "Public read published custom media"
on public.jc_custom_media for select to anon
using (is_published = true);

create policy "Authenticated read custom media"
on public.jc_custom_media for select to authenticated
using (
  is_published = true
  or exists (select 1 from public.admin_roles ar where ar.user_id = auth.uid() and ar.role = 'owner')
);

drop policy if exists "Owner insert custom media" on public.jc_custom_media;
create policy "Owner insert custom media"
on public.jc_custom_media for insert to authenticated
with check (exists (select 1 from public.admin_roles ar where ar.user_id = auth.uid() and ar.role = 'owner'));

drop policy if exists "Owner update custom media" on public.jc_custom_media;
create policy "Owner update custom media"
on public.jc_custom_media for update to authenticated
using (exists (select 1 from public.admin_roles ar where ar.user_id = auth.uid() and ar.role = 'owner'))
with check (exists (select 1 from public.admin_roles ar where ar.user_id = auth.uid() and ar.role = 'owner'));

drop policy if exists "Owner delete custom media" on public.jc_custom_media;
create policy "Owner delete custom media"
on public.jc_custom_media for delete to authenticated
using (exists (select 1 from public.admin_roles ar where ar.user_id = auth.uid() and ar.role = 'owner'));
