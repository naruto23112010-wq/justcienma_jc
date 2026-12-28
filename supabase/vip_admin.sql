-- VIP admin: grant and revoke VIP from the site's admin page, with the admin
-- code checked inside the database.
--
-- The page never writes to vip_names. It calls public.vip_admin(code, name,
-- action) and that function does the write, because it is security definer.
-- anon keeps select on vip_names and nothing else.
--
-- Run this once in the Supabase SQL editor. It contains no secret: you set the
-- admin code yourself, in the second block, and only you know it.

-- 1. Where the code lives. RLS on, no policy, so nobody can read it with the
--    publishable key. Only the security definer function below touches it.
create table if not exists public.site_secrets (
  key text primary key,
  value text not null
);
alter table public.site_secrets enable row level security;
revoke all on public.site_secrets from anon, authenticated;

-- 2. Set the admin code. Change the value to whatever he will remember, then
--    run it. Nothing in the repo or on the site contains this value.
--    Re-running this line changes the code.
insert into public.site_secrets (key, value)
values ('vip_admin_code', 'CHANGE-THIS-TO-HIS-CODE')
on conflict (key) do update set value = excluded.value;

-- 3. The function the admin page calls.
--    p_action is 'grant' (add, or bring back a hidden name) or 'revoke'
--    (active = false, the row stays).
--    It returns {ok:true, names:[...]} with the current active names, or
--    {ok:false, error:'bad_code' | 'empty_name' | 'not_found' | 'bad_action' |
--    'not_configured'}.
create or replace function public.vip_admin(
  p_code text,
  p_name text,
  p_action text default 'grant'
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  expected text;
  nm text := btrim(coalesce(p_name, ''));
  act text := lower(btrim(coalesce(p_action, 'grant')));
begin
  select value into expected from public.site_secrets where key = 'vip_admin_code';
  if expected is null or expected = '' then
    return json_build_object('ok', false, 'error', 'not_configured');
  end if;
  if coalesce(p_code, '') <> expected then
    return json_build_object('ok', false, 'error', 'bad_code');
  end if;
  if nm = '' then
    return json_build_object('ok', false, 'error', 'empty_name');
  end if;

  if act = 'grant' then
    update public.vip_names set active = true where name = nm;
    if not found then
      insert into public.vip_names (name, active) values (nm, true);
    end if;
  elsif act = 'revoke' then
    update public.vip_names set active = false where name = nm;
    if not found then
      return json_build_object('ok', false, 'error', 'not_found');
    end if;
  else
    return json_build_object('ok', false, 'error', 'bad_action');
  end if;

  return json_build_object(
    'ok', true,
    'names', (select coalesce(json_agg(name order by id), '[]'::json)
              from public.vip_names where active)
  );
end;
$$;

-- Only this function is callable from the browser; the table stays read-only.
revoke all on function public.vip_admin(text, text, text) from public;
grant execute on function public.vip_admin(text, text, text) to anon, authenticated;

-- Checking it by hand in the SQL editor:
--   select public.vip_admin('THE-CODE', 'اسم العضو', 'grant');
--   select public.vip_admin('THE-CODE', 'اسم العضو', 'revoke');
-- A wrong code answers {"ok": false, "error": "bad_code"} and changes nothing.
