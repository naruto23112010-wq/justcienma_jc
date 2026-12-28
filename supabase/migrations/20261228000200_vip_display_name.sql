-- A VIP can now be shown under a name the owner picks, with an emoji.
--
-- `name` stays the account's own name: it is what finds that person's profile
-- when the badge is drawn. `display_name` is what the owner typed in the admin
-- panel and `emoji` is the mark in front of it; the ticker and the badge show
-- that pair instead of the account name. `email` is the stable key a grant is
-- saved against, so re-granting the same account updates its row.
alter table public.vip_names add column if not exists email text;
alter table public.vip_names add column if not exists display_name text;
alter table public.vip_names add column if not exists emoji text;

create unique index if not exists vip_names_email_key
  on public.vip_names (lower(email)) where email is not null;
