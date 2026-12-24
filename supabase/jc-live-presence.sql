-- Live presence: writes are accepted only by the Edge Function using the service role.
create table if not exists public.jc_live_presence (
  session_id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  section text not null default 'home',
  last_seen timestamptz not null default now()
);
create index if not exists jc_live_presence_last_seen_idx on public.jc_live_presence(last_seen desc);
create index if not exists jc_live_presence_user_id_idx on public.jc_live_presence(user_id);
alter table public.jc_live_presence enable row level security;
revoke all on table public.jc_live_presence from anon, authenticated;
grant all on table public.jc_live_presence to service_role;

 
-- Allow signed-in users to read only their own role (needed for owner checks).
drop policy if exists "Users can read their own admin role" on public.admin_roles;
create policy "Users can read their own admin role"
on public.admin_roles
for select
to authenticated
using (user_id = (select auth.uid()));
grant select on public.admin_roles to authenticated;
