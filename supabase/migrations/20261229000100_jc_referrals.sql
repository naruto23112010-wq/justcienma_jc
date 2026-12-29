-- Referral program ("ادعو صحابك").
--
-- Every account gets one code and one link (https://justcienmajc.vercel.app/?ref=CODE).
-- A new account that arrives through a link is recorded against the account that
-- invited it. It counts only after the new account's payment request is approved
-- (jc_approve_subscription_request), so an unpaid or rejected signup never counts.
-- When an account reaches two counted referrals it gets 15 free days, added on top
-- of whatever it already has, recorded in jc_subscription_grants with source
-- 'referral'. If a counted subscriber is cancelled or refunded, the reward is
-- taken back unless those days were already used.
--
-- Additive and idempotent. Nothing here reads or rewrites existing rows except the
-- two check constraints on jc_subscription_grants (widened, same values allowed as
-- before) and jc_approve_subscription_request (same body, one call added at the end).

begin;

-- 1. A referral reward is its own grant source, like an owner gift.
alter table public.jc_subscription_grants
  drop constraint if exists jc_subscription_grants_source_check;
alter table public.jc_subscription_grants
  add constraint jc_subscription_grants_source_check check (
    source = any (array['admin', 'admin_gift', 'vodafone_cash', 'points_redemption', 'referral'])
  );

alter table public.jc_subscription_grants
  drop constraint if exists jc_subscription_grants_source_payment_check;
alter table public.jc_subscription_grants
  add constraint jc_subscription_grants_source_payment_check check (
    (source = 'admin' and payment_status = 'manual_grant' and plan_code in ('monthly', 'q3', 'h6', 'm10', 'annual'))
    or (source = 'admin_gift' and payment_status = 'not_required' and plan_code = 'free_month')
    or (source = 'vodafone_cash' and payment_status = 'paid' and plan_code in ('monthly', 'q3', 'h6', 'm10', 'annual'))
    or (source = 'points_redemption' and payment_status = 'not_required' and plan_code = 'free_month')
    or (source = 'referral' and payment_status = 'not_required' and plan_code = 'free_month')
  );

-- 2. Tables. Neither is readable or writable by anon or authenticated: the code and
-- the counter come out of the functions below, which only ever answer for the caller.
create table if not exists public.jc_referral_codes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  code text not null unique,
  created_at timestamptz not null default now(),
  constraint jc_referral_codes_code_check check (code ~ '^[A-Z0-9]{6,12}$')
);

create table if not exists public.jc_referrals (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  referrer_user_id uuid not null references auth.users(id) on delete cascade,
  referrer_email text not null,
  referred_user_id uuid not null unique references auth.users(id) on delete cascade,
  referred_email text not null,
  status text not null default 'pending',
  subscription_request_id uuid references public.subscription_requests(id) on delete set null,
  subscription_grant_id uuid references public.jc_subscription_grants(id) on delete set null,
  reward_grant_id uuid references public.jc_subscription_grants(id) on delete set null,
  qualified_at timestamptz,
  reversed_at timestamptz,
  reversed_reason text,
  created_at timestamptz not null default now(),
  constraint jc_referrals_status_check check (status in ('pending', 'qualified', 'reversed')),
  constraint jc_referrals_self_check check (
    referrer_user_id <> referred_user_id
    and lower(btrim(referrer_email)) <> lower(btrim(referred_email))
  ),
  constraint jc_referrals_referred_email_shape check (referred_email = lower(btrim(referred_email)))
);

-- One account can only ever count once, and a second account on the same email
-- never counts at all.
create unique index if not exists jc_referrals_referred_email_key
  on public.jc_referrals (lower(btrim(referred_email)));
create index if not exists jc_referrals_referrer_idx
  on public.jc_referrals (referrer_user_id, status);

alter table public.jc_referral_codes enable row level security;
alter table public.jc_referrals enable row level security;
revoke all on public.jc_referral_codes from public, anon, authenticated;
revoke all on public.jc_referrals from public, anon, authenticated;
grant all on public.jc_referral_codes to service_role;
grant all on public.jc_referrals to service_role;

-- 3. A short code, unambiguous when read out loud or typed by hand.
create or replace function public.jc_referral_new_code()
returns text
language plpgsql
volatile
set search_path = pg_catalog, public
as $function$
declare
  v_alphabet text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  v_hex text := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  v_code text := '';
  i integer;
begin
  for i in 1..8 loop
    v_code := v_code || substr(v_alphabet, (('x' || substr(v_hex, i, 1))::bit(4)::integer % 32) + 1, 1);
  end loop;
  return v_code;
end;
$function$;

-- The code is made on first use and then never changes, so a link that was already
-- shared keeps working.
create or replace function public.jc_referral_code(p_user_id uuid)
returns text
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_code text;
  i integer;
begin
  select c.code into v_code from public.jc_referral_codes as c where c.user_id = p_user_id;
  if found then
    return v_code;
  end if;
  for i in 1..8 loop
    begin
      insert into public.jc_referral_codes as c (user_id, code)
      values (p_user_id, public.jc_referral_new_code())
      returning c.code into v_code;
      return v_code;
    exception when unique_violation then
      select c.code into v_code from public.jc_referral_codes as c where c.user_id = p_user_id;
      if found then
        return v_code;
      end if;
    end;
  end loop;
  raise exception 'referral_code_generation_failed';
end;
$function$;

-- What the account page shows: its own link code, how many invited accounts have
-- paid, and whether the reward has landed.
create or replace function public.jc_my_referral()
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_uid uuid := auth.uid();
  v_code text;
  v_qualified integer := 0;
  v_pending integer := 0;
  v_reversed integer := 0;
  v_reward public.jc_subscription_grants%rowtype;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'sign_in_required');
  end if;
  v_code := public.jc_referral_code(v_uid);
  select
    count(*) filter (where r.status = 'qualified'),
    count(*) filter (where r.status = 'pending'),
    count(*) filter (where r.status = 'reversed')
    into v_qualified, v_pending, v_reversed
  from public.jc_referrals as r where r.referrer_user_id = v_uid;

  select s.* into v_reward
  from public.jc_subscription_grants as s
  where s.source = 'referral' and s.source_reference = 'referral:' || v_uid::text
  order by s.created_at desc
  limit 1;

  return jsonb_build_object(
    'ok', true,
    'code', v_code,
    'qualified', coalesce(v_qualified, 0),
    'pending', coalesce(v_pending, 0),
    'reversed', coalesce(v_reversed, 0),
    'target', 2,
    'reward_days', 15,
    'rewarded', (v_reward.id is not null and v_reward.status = 'active'),
    'reward_ends_at', case when v_reward.status = 'active' then v_reward.ends_at else null end
  );
end;
$function$;

revoke all on function public.jc_my_referral() from public, anon;
grant execute on function public.jc_my_referral() to authenticated;

-- Records who invited the signed-in account. Called right after sign-in while the
-- invite code is still in the browser, and also reads the code stored at signup
-- (raw_user_meta_data.ref_code) so an account confirmed on another device still
-- counts. One row per account, and the row is never rewritten.
create or replace function public.jc_referral_claim(p_code text default null)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_uid uuid := auth.uid();
  v_email text;
  v_created timestamptz;
  v_metadata jsonb;
  v_code text;
  v_referrer_user_id uuid;
  v_referrer_email text;
  v_existing public.jc_referrals%rowtype;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'sign_in_required');
  end if;

  select * into v_existing from public.jc_referrals as r where r.referred_user_id = v_uid;
  if found then
    return jsonb_build_object('ok', true, 'idempotent', true, 'status', v_existing.status);
  end if;

  select lower(btrim(u.email)), u.created_at, u.raw_user_meta_data
    into v_email, v_created, v_metadata
  from auth.users as u where u.id = v_uid;
  if v_email is null or v_email = '' then
    return jsonb_build_object('ok', false, 'error', 'account_email_missing');
  end if;

  v_code := lower(btrim(coalesce(
    nullif(btrim(coalesce(p_code, '')), ''),
    v_metadata ->> 'ref_code',
    ''
  )));
  if v_code = '' then
    return jsonb_build_object('ok', false, 'error', 'code_required');
  end if;
  if pg_catalog.char_length(v_code) > 24 then
    return jsonb_build_object('ok', false, 'error', 'invalid_code');
  end if;
  -- An old account cannot claim a referral after the fact.
  if v_created < pg_catalog.statement_timestamp() - interval '30 days' then
    return jsonb_build_object('ok', false, 'error', 'account_too_old');
  end if;

  select c.user_id, lower(btrim(u.email))
    into v_referrer_user_id, v_referrer_email
  from public.jc_referral_codes as c
  join auth.users as u on u.id = c.user_id
  where c.code = upper(v_code);
  if v_referrer_user_id is null then
    return jsonb_build_object('ok', false, 'error', 'invalid_code');
  end if;
  if v_referrer_user_id = v_uid or v_referrer_email = v_email then
    return jsonb_build_object('ok', false, 'error', 'self_referral');
  end if;

  begin
    insert into public.jc_referrals (
      code, referrer_user_id, referrer_email, referred_user_id, referred_email
    ) values (
      upper(v_code), v_referrer_user_id, v_referrer_email, v_uid, v_email
    );
  exception
    when unique_violation then
      return jsonb_build_object('ok', false, 'error', 'already_counted');
  end;

  return jsonb_build_object('ok', true, 'idempotent', false, 'status', 'pending');
end;
$function$;

revoke all on function public.jc_referral_claim(text) from public, anon;
grant execute on function public.jc_referral_claim(text) to authenticated;

-- The reward: 15 days on top of whatever the account has, recorded as its own
-- grant. Once per account: the first time it reaches two counted referrals.
create or replace function public.jc_referral_reward(p_referrer_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_now timestamptz := pg_catalog.statement_timestamp();
  v_reference text := 'referral:' || p_referrer_user_id::text;
  v_existing public.jc_subscription_grants%rowtype;
  v_email text;
  v_metadata jsonb;
  v_display text;
  v_vip public.vip_names%rowtype;
  v_start timestamptz;
  v_end timestamptz;
  v_new_expires timestamptz;
  v_grant_id uuid;
begin
  if p_referrer_user_id is null then
    return jsonb_build_object('ok', false, 'error', 'account_required');
  end if;

  select s.* into v_existing
  from public.jc_subscription_grants as s
  where s.source = 'referral' and s.source_reference = v_reference
  for update;
  if found then
    return jsonb_build_object('ok', true, 'idempotent', true,
      'subscription_id', v_existing.id, 'ends_at', v_existing.ends_at);
  end if;

  select lower(btrim(u.email)), u.raw_user_meta_data
    into v_email, v_metadata
  from auth.users as u where u.id = p_referrer_user_id for update;
  if v_email is null or v_email = '' then
    return jsonb_build_object('ok', false, 'error', 'account_email_missing');
  end if;
  v_display := coalesce(
    nullif(btrim(v_metadata ->> 'full_name'), ''),
    nullif(btrim(v_metadata ->> 'name'), ''),
    split_part(v_email, '@', 1)
  );

  select v.* into v_vip
  from public.vip_names as v
  where lower(v.email) = v_email
  for update;

  if found and v_vip.active is true and v_vip.expires_at is null then
    -- A permanent VIP keeps permanent access; the 15 days are still recorded.
    v_start := v_now;
    v_end := v_now + interval '15 days';
    v_new_expires := null;
  elsif found and v_vip.expires_at is not null and v_vip.expires_at > v_now then
    -- Running subscription: the reward continues from its end, it does not restart it.
    v_start := v_vip.expires_at;
    v_end := v_start + interval '15 days';
    v_new_expires := v_end;
  else
    -- Expired or never subscribed: the reward starts now.
    v_start := v_now;
    v_end := v_now + interval '15 days';
    v_new_expires := v_end;
  end if;

  insert into public.jc_subscription_grants (
    user_id, plan_code, source, source_reference, list_price_egp,
    payment_status, points_awarded, starts_at, ends_at,
    prior_vip_active, prior_vip_expires_at
  ) values (
    p_referrer_user_id, 'free_month', 'referral', v_reference, 0,
    'not_required', 0, v_start, v_end,
    coalesce(v_vip.active, false), v_vip.expires_at
  ) returning id into v_grant_id;

  insert into public.vip_names as current_vip (name, email, display_name, emoji, active, expires_at)
  values (v_display, v_email, v_display, null, true, v_new_expires)
  on conflict (lower(email)) where email is not null
  do update set
    active = true,
    expires_at = case
      when current_vip.active is true and current_vip.expires_at is null then null
      else excluded.expires_at
    end;

  update public.jc_referrals
  set reward_grant_id = v_grant_id
  where referrer_user_id = p_referrer_user_id
    and status = 'qualified'
    and reward_grant_id is null;

  return jsonb_build_object('ok', true, 'idempotent', false,
    'subscription_id', v_grant_id, 'starts_at', v_start, 'ends_at', v_end);
end;
$function$;

revoke all on function public.jc_referral_reward(uuid) from public, anon, authenticated;

-- Called from the approval path only. Counts a referral once, and hands out the
-- reward the moment the second one lands.
create or replace function public.jc_referral_qualify(p_referred_user_id uuid, p_request_id uuid, p_grant_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_ref public.jc_referrals%rowtype;
  v_qualified integer;
  v_reward jsonb;
begin
  select r.* into v_ref from public.jc_referrals as r
  where r.referred_user_id = p_referred_user_id for update;
  if not found then
    return jsonb_build_object('ok', true, 'counted', false);
  end if;
  if v_ref.status <> 'pending' then
    return jsonb_build_object('ok', true, 'counted', false, 'status', v_ref.status);
  end if;

  update public.jc_referrals
  set status = 'qualified',
      qualified_at = pg_catalog.statement_timestamp(),
      subscription_request_id = coalesce(subscription_request_id, p_request_id),
      subscription_grant_id = coalesce(subscription_grant_id, p_grant_id)
  where id = v_ref.id;

  select count(*) into v_qualified
  from public.jc_referrals as r
  where r.referrer_user_id = v_ref.referrer_user_id and r.status = 'qualified';

  if coalesce(v_qualified, 0) >= 2 then
    v_reward := public.jc_referral_reward(v_ref.referrer_user_id);
  end if;

  return jsonb_build_object('ok', true, 'counted', true,
    'qualified', coalesce(v_qualified, 0), 'reward', v_reward);
end;
$function$;

revoke all on function public.jc_referral_qualify(uuid, uuid, uuid) from public, anon, authenticated;

-- Undo: the counted subscriber was cancelled or refunded. The reward goes back,
-- minus any days already used.
create or replace function public.jc_referral_reverse(p_referred_user_id uuid, p_reason text default null)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_now timestamptz := pg_catalog.statement_timestamp();
  v_ref public.jc_referrals%rowtype;
  v_reward public.jc_subscription_grants%rowtype;
  v_expires timestamptz;
  v_remaining interval;
  v_new_expires timestamptz;
begin
  if p_referred_user_id is null then
    return jsonb_build_object('ok', false, 'error', 'account_required');
  end if;

  select r.* into v_ref from public.jc_referrals as r
  where r.referred_user_id = p_referred_user_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'referral_not_found');
  end if;
  if v_ref.status = 'reversed' then
    return jsonb_build_object('ok', true, 'idempotent', true, 'reversed', true);
  end if;

  update public.jc_referrals
  set status = 'reversed',
      reversed_at = v_now,
      reversed_reason = nullif(btrim(coalesce(p_reason, '')), '')
  where id = v_ref.id;

  if v_ref.status <> 'qualified' then
    -- Never counted, so there is no reward to take back.
    return jsonb_build_object('ok', true, 'reversed', true, 'reward_removed', false);
  end if;

  select s.* into v_reward
  from public.jc_subscription_grants as s
  where s.source = 'referral' and s.source_reference = 'referral:' || v_ref.referrer_user_id::text
  for update;
  if not found or v_reward.status <> 'active' then
    return jsonb_build_object('ok', true, 'reversed', true, 'reward_removed', false);
  end if;

  select v.expires_at into v_expires
  from public.vip_names as v
  where lower(v.email) = lower(v_ref.referrer_email)
  for update;

  if v_expires is null then
    -- Permanent VIP: there are no days to remove, the record is just cancelled.
    update public.jc_subscription_grants set status = 'cancelled' where id = v_reward.id;
    return jsonb_build_object('ok', true, 'reversed', true, 'reward_removed', false, 'reason', 'permanent_vip');
  end if;

  v_remaining := greatest(interval '0', v_reward.ends_at - greatest(v_now, v_reward.starts_at));
  if v_remaining <= interval '0' then
    -- The 15 days were already used up.
    update public.jc_subscription_grants set status = 'cancelled' where id = v_reward.id;
    return jsonb_build_object('ok', true, 'reversed', true, 'reward_removed', false, 'reason', 'already_consumed');
  end if;

  v_new_expires := v_expires - v_remaining;
  if v_new_expires < v_now then
    v_new_expires := v_now;
  end if;
  update public.vip_names
  set expires_at = v_new_expires
  where lower(email) = lower(v_ref.referrer_email);

  update public.jc_subscription_grants set status = 'cancelled' where id = v_reward.id;

  return jsonb_build_object('ok', true, 'reversed', true, 'reward_removed', true,
    'days_removed', round(extract(epoch from v_remaining) / 86400.0, 2),
    'new_expires_at', v_new_expires);
end;
$function$;

revoke all on function public.jc_referral_reverse(uuid, text) from public, anon, authenticated;

-- The site's only "cancel this person's VIP" action is deactivating the row, so a
-- deactivation is what a refund looks like from here.
create or replace function public.jc_referral_on_vip_revoke()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_ref record;
begin
  if coalesce(old.active, false) and not coalesce(new.active, false) and new.email is not null then
    -- Matched on the email the referral was recorded with, so it reverses the
    -- account that was actually counted.
    for v_ref in
      select r.referred_user_id
      from public.jc_referrals as r
      where lower(btrim(r.referred_email)) = lower(btrim(new.email))
        and r.status = 'qualified'
    loop
      perform public.jc_referral_reverse(v_ref.referred_user_id, 'vip_revoked');
    end loop;
  end if;
  return null;
end;
$function$;

drop trigger if exists jc_referral_vip_revoke on public.vip_names;
create trigger jc_referral_vip_revoke
  after update of active on public.vip_names
  for each row execute function public.jc_referral_on_vip_revoke();

-- 4. Approval counts the referral. A referral problem must never block a paid
-- approval, so its failure is logged and swallowed.
create or replace function public.jc_approve_subscription_request(p_request_id uuid, p_actor_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_user_id uuid;
  v_request public.subscription_requests%rowtype;
  v_grant public.jc_subscription_grants%rowtype;
  v_email text;
  v_metadata jsonb;
  v_display_name text;
  v_grant_result jsonb;
  v_grant_id uuid;
  v_balance integer;
begin
  if p_actor_user_id is null or not exists (
    select 1 from public.admin_roles as ar
    where ar.user_id = p_actor_user_id and ar.role = 'owner'
  ) then
    return jsonb_build_object('ok', false, 'error', 'not_authorized');
  end if;
  if p_request_id is null then
    return jsonb_build_object('ok', false, 'error', 'request_id_required');
  end if;
  select r.user_id into v_user_id
  from public.subscription_requests as r where r.id = p_request_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'request_not_found');
  end if;

  -- Keep the same lock order as request creation: account first, request second.
  select pg_catalog.lower(pg_catalog.btrim(u.email)), u.raw_user_meta_data
    into v_email, v_metadata
  from auth.users as u where u.id = v_user_id for update;
  if not found or v_email is null or v_email = '' then
    return jsonb_build_object('ok', false, 'error', 'account_email_missing');
  end if;
  select r.* into v_request
  from public.subscription_requests as r where r.id = p_request_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'request_not_found');
  end if;

  if v_request.status = 'approved' then
    select s.* into v_grant
    from public.jc_subscription_grants as s where s.id = v_request.subscription_grant_id;
    if not found then
      return jsonb_build_object('ok', false, 'error', 'approved_grant_missing');
    end if;
    select coalesce(pg_catalog.sum(l.points_delta), 0)::integer into v_balance
    from public.jc_points_ledger as l where l.user_id = v_request.user_id;
    return jsonb_build_object(
      'ok', true, 'idempotent', true,
      'request_id', v_request.id,
      'user_id', v_request.user_id,
      'subscription_id', v_grant.id,
      'plan', v_request.plan,
      'points_awarded', v_grant.points_awarded,
      'balance', v_balance,
      'starts_at', v_grant.starts_at,
      'ends_at', v_grant.ends_at,
      'status', v_request.status
    );
  end if;
  if v_request.status <> 'pending' then
    return jsonb_build_object('ok', false, 'error', 'request_not_pending');
  end if;

  v_display_name := coalesce(
    nullif(pg_catalog.btrim(v_metadata ->> 'full_name'), ''),
    nullif(pg_catalog.btrim(v_metadata ->> 'name'), ''),
    pg_catalog.split_part(v_email, '@', 1)
  );
  v_grant_result := public.jc_grant_subscription(
    v_request.user_id,
    v_request.plan,
    'vodafone_cash',
    v_request.idempotency_key::text,
    null,
    v_display_name,
    null
  );
  if coalesce(v_grant_result ->> 'ok', 'false') <> 'true' then
    return v_grant_result;
  end if;
  v_grant_id := (v_grant_result ->> 'subscription_id')::uuid;

  update public.subscription_requests
  set status = 'approved',
      reviewed_at = pg_catalog.statement_timestamp(),
      reviewed_by = p_actor_user_id,
      subscription_grant_id = v_grant_id
  where id = p_request_id;

  -- The payment is approved and real: count the referral that brought this account in.
  begin
    perform public.jc_referral_qualify(v_request.user_id, p_request_id, v_grant_id);
  exception when others then
    raise warning 'jc_referral_qualify failed for request %: %', p_request_id, sqlerrm;
  end;

  return jsonb_build_object(
    'ok', true,
    'idempotent', coalesce((v_grant_result ->> 'idempotent')::boolean, false),
    'request_id', p_request_id,
    'user_id', v_request.user_id,
    'subscription_id', v_grant_id,
    'plan', v_request.plan,
    'points_awarded', (v_grant_result ->> 'points_awarded')::integer,
    'balance', (v_grant_result ->> 'balance')::integer,
    'starts_at', v_grant_result -> 'starts_at',
    'ends_at', v_grant_result -> 'ends_at',
    'status', 'approved'
  );
end;
$function$;

revoke all on function public.jc_approve_subscription_request(uuid, uuid) from public, anon, authenticated;
grant execute on function public.jc_approve_subscription_request(uuid, uuid) to service_role;

commit;
