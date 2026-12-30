-- Banners, animated frames, username-based point gifts and in-site title alerts.
--
-- Everything here is server-side: the catalogue rows carry the prices, the
-- ownership table carries what an account owns, the gift transfer moves points
-- in the ledger as one atomic pair, and the alert queue is written by a trigger
-- when a published title matches an account's favourite genres.

-- ---------------------------------------------------------------- 1. catalogue
-- A banner sits behind the profile card and an animated frame is a frame the
-- buyer owns; both are store categories like titles and backgrounds.
alter table public.jc_store_items drop constraint if exists jc_store_items_item_type_check;
alter table public.jc_store_items add constraint jc_store_items_item_type_check
  check (item_type = any (array['title', 'background', 'banner', 'frame']));

alter table public.jc_store_owned_items drop constraint if exists jc_store_owned_items_item_type_check;
alter table public.jc_store_owned_items add constraint jc_store_owned_items_item_type_check
  check (item_type = any (array['theme', 'frame', 'title', 'background', 'banner']));

-- Animated frames cost more than the priciest static frame (60).
insert into public.jc_store_items (item_type, item_id, label, price, active) values
  ('banner', 'nightcity', 'غلاف مدينة الليل', 40, true),
  ('banner', 'sunset',    'غلاف الغروب',      60, true),
  ('banner', 'goldcover', 'غلاف ذهبي',        80, true),
  ('frame',  'anim_lion',    'الأسد المتوهج',    95, true),
  ('frame',  'anim_phoenix', 'العنقاء المشتعلة', 110, true),
  ('frame',  'anim_ring',    'حلقة النبض',       90, true)
on conflict (item_type, item_id) do update
  set label = excluded.label, price = excluded.price, active = true;

-- ---------------------------------------------------------------- 2. usernames
-- A gift needs a stable handle per account. Profiles carry per-profile names and
-- vip_names carries decorated display names, so neither can address an account.
create table if not exists public.jc_usernames (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  username   text not null,
  created_at timestamptz not null default now(),
  constraint jc_usernames_format check (username ~ '^[a-z0-9_]{3,20}$')
);
create unique index if not exists jc_usernames_username_key on public.jc_usernames (username);
alter table public.jc_usernames enable row level security;

drop policy if exists jc_usernames_read on public.jc_usernames;
create policy jc_usernames_read on public.jc_usernames for select using (true);

create or replace function public.jc_claim_username(p_username text)
returns jsonb
language plpgsql
security definer
set search_path to 'pg_catalog', 'public'
as $$
declare
  v_user uuid := auth.uid();
  v_name text := pg_catalog.lower(pg_catalog.btrim(coalesce(p_username, '')));
begin
  if v_user is null then
    return jsonb_build_object('ok', false, 'error', 'sign_in_required');
  end if;
  if v_name !~ '^[a-z0-9_]{3,20}$' then
    return jsonb_build_object('ok', false, 'error', 'invalid_username');
  end if;
  begin
    insert into public.jc_usernames (user_id, username) values (v_user, v_name)
    on conflict (user_id) do update set username = excluded.username;
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'taken');
  end;
  return jsonb_build_object('ok', true, 'username', v_name);
end $$;

-- ------------------------------------------------------------ 3. gift transfer
-- Two ledger rows in one transaction: the sender is debited and the recipient
-- credited. The balance check runs under a lock, so no gift can overspend.
alter table public.jc_points_ledger drop constraint if exists jc_points_ledger_entry_type_check;
alter table public.jc_points_ledger add constraint jc_points_ledger_entry_type_check
  check (entry_type = any (array['subscription_award', 'redemption', 'reversal', 'adjustment', 'gift_sent', 'gift_received']));

alter table public.jc_points_ledger drop constraint if exists jc_points_ledger_shape_check;
alter table public.jc_points_ledger add constraint jc_points_ledger_shape_check check (
     (entry_type = 'subscription_award' and points_delta > 0 and subscription_grant_id is not null and redemption_id is null and related_entry_id is null)
  or (entry_type = 'redemption'         and points_delta < 0 and redemption_id is not null and related_entry_id is null)
  or (entry_type = 'reversal'           and related_entry_id is not null and subscription_grant_id is null and redemption_id is null)
  or (entry_type = 'adjustment'         and related_entry_id is null)
  or (entry_type = 'gift_sent'          and points_delta < 0 and related_entry_id is null and subscription_grant_id is null and redemption_id is null)
  or (entry_type = 'gift_received'      and points_delta > 0 and related_entry_id is not null and subscription_grant_id is null and redemption_id is null)
);

create or replace function public.jc_gift_points(p_to_username text, p_points integer, p_idempotency_key uuid)
returns jsonb
language plpgsql
security definer
set search_path to 'pg_catalog', 'public'
as $$
declare
  v_user     uuid := auth.uid();
  v_handle   text := pg_catalog.lower(pg_catalog.ltrim(pg_catalog.btrim(coalesce(p_to_username, '')), '@'));
  v_points   integer := coalesce(p_points, 0);
  v_to       uuid;
  v_balance  integer;
  v_from     text;
  v_debit    uuid;
begin
  if v_user is null then
    return jsonb_build_object('ok', false, 'error', 'sign_in_required');
  end if;
  if p_idempotency_key is null then
    return jsonb_build_object('ok', false, 'error', 'invalid_request');
  end if;
  if v_points < 10 or v_points > 500 then
    return jsonb_build_object('ok', false, 'error', 'invalid_amount', 'min', 10, 'max', 500);
  end if;
  select user_id into v_to from public.jc_usernames where username = v_handle;
  if v_to is null then
    return jsonb_build_object('ok', false, 'error', 'recipient_not_found');
  end if;
  if v_to = v_user then
    return jsonb_build_object('ok', false, 'error', 'self_gift');
  end if;
  if exists (
    select 1 from public.jc_points_ledger
    where user_id = v_user and entry_type = 'gift_sent' and source_reference = p_idempotency_key::text
  ) then
    return jsonb_build_object('ok', true, 'duplicate', true);
  end if;

  -- lock both accounts in a fixed order so two crossing gifts cannot deadlock
  perform pg_catalog.pg_advisory_xact_lock(hashtext('jc_points:' || least(v_user::text, v_to::text)));
  perform pg_catalog.pg_advisory_xact_lock(hashtext('jc_points:' || greatest(v_user::text, v_to::text)));

  select coalesce(sum(points_delta), 0) into v_balance
  from public.jc_points_ledger where user_id = v_user;
  if v_balance < v_points then
    return jsonb_build_object('ok', false, 'error', 'insufficient_points', 'balance', v_balance);
  end if;

  select username into v_from from public.jc_usernames where user_id = v_user;

  insert into public.jc_points_ledger (user_id, entry_type, points_delta, source_reference, reason, details)
  values (v_user, 'gift_sent', -v_points, p_idempotency_key::text, 'إرسال نقاط هدية',
          jsonb_build_object('to_username', v_handle, 'points', v_points))
  returning id into v_debit;

  -- source_reference is mandatory on every ledger row; the credit carries the
  -- same idempotency key with an :in suffix so both sides trace to one transfer.
  insert into public.jc_points_ledger (user_id, entry_type, points_delta, related_entry_id, source_reference, reason, details)
  values (v_to, 'gift_received', v_points, v_debit, p_idempotency_key::text || ':in', 'هدية نقاط',
          jsonb_build_object('from_username', v_from, 'points', v_points));

  return jsonb_build_object('ok', true, 'sent', v_points, 'to', v_handle, 'balance', v_balance - v_points);
end $$;

-- ------------------------------------------------- 4. favourite genres + alerts
create table if not exists public.jc_favorite_genres (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  genre_ids  integer[] not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.jc_favorite_genres enable row level security;

drop policy if exists jc_favorite_genres_read on public.jc_favorite_genres;
create policy jc_favorite_genres_read on public.jc_favorite_genres for select using (user_id = auth.uid());

create table if not exists public.jc_title_alerts (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  media_id   text not null,
  title      text not null,
  genre_ids  integer[] not null default '{}',
  created_at timestamptz not null default now(),
  read_at    timestamptz,
  constraint jc_title_alerts_unique unique (user_id, media_id)
);
alter table public.jc_title_alerts enable row level security;

drop policy if exists jc_title_alerts_read on public.jc_title_alerts;
create policy jc_title_alerts_read on public.jc_title_alerts for select using (user_id = auth.uid());

drop policy if exists jc_title_alerts_mark_read on public.jc_title_alerts;
create policy jc_title_alerts_mark_read on public.jc_title_alerts for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create or replace function public.jc_save_favorite_genres(p_genre_ids integer[])
returns jsonb
language plpgsql
security definer
set search_path to 'pg_catalog', 'public'
as $$
declare
  v_user uuid := auth.uid();
  v_ids integer[];
begin
  if v_user is null then
    return jsonb_build_object('ok', false, 'error', 'sign_in_required');
  end if;
  select coalesce(array_agg(distinct g), '{}') into v_ids
  from unnest(coalesce(p_genre_ids, '{}'::integer[])) as g
  where g between 1 and 100000;
  if array_length(v_ids, 1) > 12 then
    return jsonb_build_object('ok', false, 'error', 'too_many');
  end if;
  insert into public.jc_favorite_genres (user_id, genre_ids, updated_at)
  values (v_user, coalesce(v_ids, '{}'), now())
  on conflict (user_id) do update set genre_ids = excluded.genre_ids, updated_at = now();
  return jsonb_build_object('ok', true, 'genre_ids', coalesce(v_ids, '{}'));
end $$;

-- A title added to the site's own catalogue reaches the accounts that follow its
-- genres. The alert is stored per account and read in the site's bell.
create or replace function public.jc_queue_genre_alert(p_media_id text, p_title text, p_genre_ids integer[])
returns integer
language plpgsql
security definer
set search_path to 'pg_catalog', 'public'
as $$
declare
  v_count integer := 0;
begin
  if coalesce(array_length(p_genre_ids, 1), 0) = 0 then
    return 0;
  end if;
  with inserted as (
    insert into public.jc_title_alerts (user_id, media_id, title, genre_ids)
    select g.user_id, coalesce(p_media_id, ''), coalesce(p_title, ''), p_genre_ids
    from public.jc_favorite_genres g
    where g.genre_ids && p_genre_ids
    on conflict (user_id, media_id) do nothing
    returning 1
  )
  select count(*) into v_count from inserted;
  return v_count;
end $$;

alter table public.jc_custom_media add column if not exists genre_ids integer[] not null default '{}';

create or replace function public.jc_custom_media_alert_trigger()
returns trigger
language plpgsql
security definer
set search_path to 'pg_catalog', 'public'
as $$
begin
  if new.is_published is true and coalesce(array_length(new.genre_ids, 1), 0) > 0 then
    perform public.jc_queue_genre_alert(new.id::text, new.title, new.genre_ids);
  end if;
  return new;
end $$;

drop trigger if exists jc_custom_media_alert on public.jc_custom_media;
create trigger jc_custom_media_alert
  after insert or update of is_published, genre_ids on public.jc_custom_media
  for each row execute function public.jc_custom_media_alert_trigger();

-- ----------------------------------------------------------------- 5. grants
-- RLS decides which rows; the role still needs table privileges to reach them.
grant select on public.jc_usernames to authenticated;
grant select on public.jc_favorite_genres to authenticated;
grant select on public.jc_title_alerts to authenticated;
grant update (read_at) on public.jc_title_alerts to authenticated;

grant execute on function public.jc_claim_username(text) to authenticated;
grant execute on function public.jc_gift_points(text, integer, uuid) to authenticated;
grant execute on function public.jc_save_favorite_genres(integer[]) to authenticated;
revoke execute on function public.jc_claim_username(text) from anon;
revoke execute on function public.jc_gift_points(text, integer, uuid) from anon;
revoke execute on function public.jc_save_favorite_genres(integer[]) from anon;
revoke execute on function public.jc_queue_genre_alert(text, text, integer[]) from anon;
