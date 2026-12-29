-- VIP space: watchlists, profile card settings and the viewing calendar.
--
-- One document per profile, keyed by the profile row itself, so a signed-in
-- account carries its lists, card shape and calendar to any device.
--
-- Run once in the Supabase dashboard (SQL editor) for project mgdsdwtqidkfpugjigrg,
-- the same way vip_names.sql and the points scripts are run. Nothing else in the
-- site changes; until this runs the page keeps everything on the device.

create table if not exists public.jc_profile_space (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists jc_profile_space_user_idx
  on public.jc_profile_space (user_id);

alter table public.jc_profile_space enable row level security;
grant select, insert, update, delete on public.jc_profile_space to authenticated;

drop policy if exists "Users read own profile space" on public.jc_profile_space;
create policy "Users read own profile space"
  on public.jc_profile_space for select to authenticated
  using (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.profiles p
      where p.id = profile_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "Users insert own profile space" on public.jc_profile_space;
create policy "Users insert own profile space"
  on public.jc_profile_space for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.profiles p
      where p.id = profile_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "Users update own profile space" on public.jc_profile_space;
create policy "Users update own profile space"
  on public.jc_profile_space for update to authenticated
  using (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.profiles p
      where p.id = profile_id and p.user_id = (select auth.uid())
    )
  )
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.profiles p
      where p.id = profile_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "Users delete own profile space" on public.jc_profile_space;
create policy "Users delete own profile space"
  on public.jc_profile_space for delete to authenticated
  using (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.profiles p
      where p.id = profile_id and p.user_id = (select auth.uid())
    )
  );

-- Covers for a list are images, so they live in the avatar bucket the site
-- already uses, under <user id>/lists/. No new bucket is needed.

-- Supabase's default privileges hand new tables TRUNCATE/REFERENCES/TRIGGER for
-- anon and authenticated. RLS does not cover TRUNCATE, and nothing on the site
-- needs any of the three, so they are taken away again.
revoke truncate, references, trigger on public.jc_profile_space from anon, authenticated;
