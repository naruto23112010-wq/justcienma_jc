-- Owner-only identity lookup for the live presence table.
-- Turns the account ids behind active sessions into a display name and the sign-in email,
-- so the analytics page shows a person instead of a session id.
create or replace function public.jc_presence_identities(ids uuid[])
returns table (user_id uuid, display_name text, email text)
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not exists (
    select 1 from public.admin_roles
    where admin_roles.user_id = auth.uid() and admin_roles.role = 'owner'
  ) then
    raise exception 'owner access required' using errcode = '42501';
  end if;

  return query
    select u.id,
           nullif(btrim(coalesce(p.name, '')), ''),
           u.email::text
    from auth.users u
    left join public.profiles p on p.user_id = u.id
    where u.id = any(ids);
end;
$$;

revoke all on function public.jc_presence_identities(uuid[]) from public, anon;
grant execute on function public.jc_presence_identities(uuid[]) to authenticated;
