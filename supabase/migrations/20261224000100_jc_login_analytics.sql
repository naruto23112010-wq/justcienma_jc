-- Owner-only analytics reads are performed by the jc-live-presence Edge Function with service role.
create table if not exists public.jc_login_events (
  event_id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists jc_login_events_user_created_idx
  on public.jc_login_events(user_id, created_at desc);
alter table public.jc_login_events enable row level security;
revoke all on table public.jc_login_events from anon, authenticated;
grant all on table public.jc_login_events to service_role;
