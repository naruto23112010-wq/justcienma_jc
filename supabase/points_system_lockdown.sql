-- JustCinema VIP email read lockdown.
-- Run this ONLY after deploying the matching JS/Edge Function patch, so no live
-- client still reads public.vip_names.email directly.
-- The safe public surface remains public.jc_vip_names_public (display fields only).

begin;

drop policy if exists "vip names are public to read" on public.vip_names;
revoke select on table public.vip_names from public, anon, authenticated;

revoke all on table public.jc_vip_names_public from public, anon, authenticated;
grant select on table public.jc_vip_names_public to anon, authenticated;

-- `jc_my_vip_status()` is the only client path that checks whether the signed-in
-- account is VIP. It accepts no user/email parameter and returns only that
-- caller's own display name, emoji and VIP result.
revoke all on function public.jc_my_vip_status() from public, anon, authenticated, service_role;
grant execute on function public.jc_my_vip_status() to authenticated;

commit;
