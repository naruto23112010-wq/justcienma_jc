-- JustCinema account directory and login metrics
-- Run once in Supabase SQL Editor. Never expose the service_role key in browser code.

create table if not exists public.jc_account_directory (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now(),
  last_sign_in_at timestamptz,
  login_count bigint not null default 0
);
alter table public.jc_account_directory enable row level security;
revoke all on public.jc_account_directory from anon, authenticated;
grant select on public.jc_account_directory to authenticated;
drop policy if exists "Owner can read account directory" on public.jc_account_directory;
create policy "Owner can read account directory"
on public.jc_account_directory for select to authenticated
using (exists (
  select 1 from public.admin_roles ar
  where ar.user_id = auth.uid() and ar.role = 'owner'
));

create or replace function public.jc_sync_auth_account()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.jc_account_directory(user_id,email,created_at,last_sign_in_at,login_count)
  values (
    new.id,
    new.email,
    coalesce(new.created_at, now()),
    new.last_sign_in_at,
    case when new.last_sign_in_at is null then 0 else 1 end
  )
  on conflict (user_id) do update set
    email = excluded.email,
    last_sign_in_at = excluded.last_sign_in_at,
    login_count = public.jc_account_directory.login_count +
      case when public.jc_account_directory.last_sign_in_at is distinct from excluded.last_sign_in_at
           and excluded.last_sign_in_at is not null then 1 else 0 end;
  return new;
end;
$$;

drop trigger if exists jc_auth_account_sync on auth.users;
create trigger jc_auth_account_sync
after insert or update of email,last_sign_in_at on auth.users
for each row execute function public.jc_sync_auth_account();

insert into public.jc_account_directory(user_id,email,created_at,last_sign_in_at,login_count)
select id,email,coalesce(created_at,now()),last_sign_in_at,
       case when last_sign_in_at is null then 0 else 1 end
from auth.users
on conflict (user_id) do update set
  email=excluded.email,
  last_sign_in_at=excluded.last_sign_in_at;
