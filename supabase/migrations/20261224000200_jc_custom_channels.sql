-- JustCinema shared owner-managed TV channels and server score board.
-- Safe to apply once the matching UI deployment is ready.
create table if not exists public.jc_custom_channels (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  stream_url text not null check (stream_url ~ '^https://'),
  fallback_url text check (fallback_url is null or fallback_url ~ '^https://'),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists jc_custom_channels_active_order_idx
  on public.jc_custom_channels (is_active, sort_order, created_at);
alter table public.jc_custom_channels enable row level security;
revoke all on public.jc_custom_channels from anon, authenticated;
grant select on public.jc_custom_channels to anon, authenticated;
grant insert, update, delete on public.jc_custom_channels to authenticated;
drop policy if exists "Public read active custom channels" on public.jc_custom_channels;
create policy "Public read active custom channels" on public.jc_custom_channels
  for select to anon using (is_active = true);
drop policy if exists "Signed-in read custom channels" on public.jc_custom_channels;
create policy "Signed-in read custom channels" on public.jc_custom_channels
  for select to authenticated using (
    is_active = true or exists (
      select 1 from public.admin_roles ar
      where ar.user_id = auth.uid() and ar.role = 'owner'
    )
  );
drop policy if exists "Owner insert custom channels" on public.jc_custom_channels;
create policy "Owner insert custom channels" on public.jc_custom_channels
  for insert to authenticated with check (exists (
    select 1 from public.admin_roles ar where ar.user_id = auth.uid() and ar.role = 'owner'
  ));
drop policy if exists "Owner update custom channels" on public.jc_custom_channels;
create policy "Owner update custom channels" on public.jc_custom_channels
  for update to authenticated using (exists (
    select 1 from public.admin_roles ar where ar.user_id = auth.uid() and ar.role = 'owner'
  )) with check (exists (
    select 1 from public.admin_roles ar where ar.user_id = auth.uid() and ar.role = 'owner'
  ));
drop policy if exists "Owner delete custom channels" on public.jc_custom_channels;
create policy "Owner delete custom channels" on public.jc_custom_channels
  for delete to authenticated using (exists (
    select 1 from public.admin_roles ar where ar.user_id = auth.uid() and ar.role = 'owner'
  ));
