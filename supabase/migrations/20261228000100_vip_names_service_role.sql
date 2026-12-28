-- Let the admin edge function read and write vip_names with its service role.
--
-- vip_names.sql gave anon and authenticated SELECT and nothing else, so the
-- service role had no table privileges at all: an insert or update from the
-- admin-communications function failed with 42501 permission denied. The
-- function is the only writer, and it runs only after its own owner check.
grant select, insert, update on public.vip_names to service_role;
