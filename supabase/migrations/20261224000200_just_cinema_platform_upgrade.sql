-- Just Cinema platform upgrade: profile activity, analytics attribution, and owner audit trail.
-- Safe to apply after review; no existing user rows are deleted or rewritten.

alter table public.profiles
  add column if not exists updated_at timestamptz not null default now();

create unique index if not exists profiles_user_name_ci_uidx
  on public.profiles (user_id, lower(name));

create index if not exists profiles_user_created_idx
  on public.profiles (user_id, created_at);

create table if not exists public.jc_profile_activity (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  media_id integer not null,
  media_type text not null check (media_type in ('movie','tv')),
  activity_type text not null check (activity_type in ('history','favorite','watched','progress')),
  media_snapshot jsonb not null default '{}'::jsonb check (jsonb_typeof(media_snapshot) = 'object'),
  progress_seconds integer not null default 0 check (progress_seconds >= 0),
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (profile_id, media_id, media_type, activity_type)
);

create index if not exists jc_profile_activity_user_updated_idx
  on public.jc_profile_activity (user_id, updated_at desc);
create index if not exists jc_profile_activity_profile_type_idx
  on public.jc_profile_activity (profile_id, activity_type, updated_at desc);

alter table public.jc_profile_activity enable row level security;
grant select, insert, update, delete on public.jc_profile_activity to authenticated;

drop policy if exists "Users read own profile activity" on public.jc_profile_activity;
create policy "Users read own profile activity"
  on public.jc_profile_activity for select to authenticated
  using (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.profiles p
      where p.id = profile_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "Users insert own profile activity" on public.jc_profile_activity;
create policy "Users insert own profile activity"
  on public.jc_profile_activity for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.profiles p
      where p.id = profile_id and p.user_id = (select auth.uid())
    )
  );

drop policy if exists "Users update own profile activity" on public.jc_profile_activity;
create policy "Users update own profile activity"
  on public.jc_profile_activity for update to authenticated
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

drop policy if exists "Users delete own profile activity" on public.jc_profile_activity;
create policy "Users delete own profile activity"
  on public.jc_profile_activity for delete to authenticated
  using (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.profiles p
      where p.id = profile_id and p.user_id = (select auth.uid())
    )
  );

create table if not exists public.jc_admin_audit_log (
  id bigint generated always as identity primary key,
  actor_user_id uuid not null references auth.users(id) on delete restrict,
  action text not null check (char_length(action) between 1 and 80),
  target_user_id uuid references auth.users(id) on delete set null,
  details jsonb not null default '{}'::jsonb check (jsonb_typeof(details) = 'object'),
  created_at timestamptz not null default now()
);

create index if not exists jc_admin_audit_log_created_idx
  on public.jc_admin_audit_log (created_at desc);
create index if not exists jc_admin_audit_log_actor_idx
  on public.jc_admin_audit_log (actor_user_id, created_at desc);

alter table public.jc_admin_audit_log enable row level security;

drop policy if exists "Owner reads admin audit log" on public.jc_admin_audit_log;
create policy "Owner reads admin audit log"
  on public.jc_admin_audit_log for select to authenticated
  using (
    exists (
      select 1 from public.admin_roles ar
      where ar.user_id = (select auth.uid()) and ar.role = 'owner'
    )
  );

-- Only trusted Edge Functions using the service role may append audit records.
revoke all on public.jc_admin_audit_log from anon, authenticated;
grant select on public.jc_admin_audit_log to authenticated;
grant usage, select on sequence public.jc_admin_audit_log_id_seq to service_role;
grant select, insert on public.jc_admin_audit_log to service_role;

alter table public.jc_events
  add column if not exists user_id uuid references auth.users(id) on delete set null,
  add column if not exists event_type text not null default 'page_view',
  add column if not exists referrer text,
  add column if not exists source_domain text,
  add column if not exists metadata jsonb not null default '{}'::jsonb;

create index if not exists jc_events_created_section_idx
  on public.jc_events (created_at desc, section);
create index if not exists jc_events_source_created_idx
  on public.jc_events (source_domain, created_at desc);
create index if not exists jc_events_user_created_idx
  on public.jc_events (user_id, created_at desc);

-- Prevent anonymous clients from attributing page views to another account.
drop policy if exists "Public insert analytics events" on public.jc_events;
create policy "Public insert analytics events"
  on public.jc_events for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));

-- Shared profile avatars: public read, authenticated users may write only inside their own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('jc-profile-avatars', 'jc-profile-avatars', false, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Profile avatars are publicly readable" on storage.objects;
drop policy if exists "Users read own profile avatars" on storage.objects;
create policy "Users read own profile avatars"
  on storage.objects for select to authenticated
  using (bucket_id = 'jc-profile-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Users upload own profile avatars" on storage.objects;
create policy "Users upload own profile avatars"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'jc-profile-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Users update own profile avatars" on storage.objects;
create policy "Users update own profile avatars"
  on storage.objects for update to authenticated
  using (bucket_id = 'jc-profile-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'jc-profile-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Users delete own profile avatars" on storage.objects;
create policy "Users delete own profile avatars"
  on storage.objects for delete to authenticated
  using (bucket_id = 'jc-profile-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create or replace function public.jc_touch_profile_updated_at()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists jc_profiles_touch_updated_at on public.profiles;
create trigger jc_profiles_touch_updated_at
before update on public.profiles
for each row execute function public.jc_touch_profile_updated_at();

create or replace function public.jc_touch_profile_activity_updated_at()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists jc_profile_activity_touch_updated_at on public.jc_profile_activity;
create trigger jc_profile_activity_touch_updated_at
before update on public.jc_profile_activity
for each row execute function public.jc_touch_profile_activity_updated_at();

-- Trigger functions are not public RPC endpoints.
revoke all on function public.jc_touch_profile_updated_at() from public, anon, authenticated;
revoke all on function public.jc_touch_profile_activity_updated_at() from public, anon, authenticated;

-- Keep the project's existing RLS event trigger active, but remove client EXECUTE grants.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    execute 'revoke all on function public.rls_auto_enable() from public, anon, authenticated';
  end if;
end
$$;
