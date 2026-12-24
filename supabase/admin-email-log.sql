-- Owner-only email delivery history for JustCinema.
create table if not exists public.jc_email_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  sender_id uuid references auth.users(id) on delete set null,
  recipient_id uuid references auth.users(id) on delete set null,
  kind text not null check (kind in ('individual', 'announcement')),
  subject text not null,
  status text not null check (status in ('sent', 'failed'))
);

create index if not exists jc_email_log_created_at_idx
  on public.jc_email_log (created_at desc);

alter table public.jc_email_log enable row level security;

revoke all on table public.jc_email_log from anon, authenticated;
grant select on table public.jc_email_log to authenticated;

drop policy if exists "jc_email_log_owner_read" on public.jc_email_log;
create policy "jc_email_log_owner_read"
  on public.jc_email_log
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.admin_roles ar
      where ar.user_id = (select auth.uid())
        and ar.role = 'owner'
    )
  );
