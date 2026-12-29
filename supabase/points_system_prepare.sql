-- JustCinema VIP points and private VIP identity support.
-- Phase 1 of the rollout. Run this BEFORE deploying the JS/Edge Function patch.
-- The migration is additive: existing VIP rows are not rewritten or deleted.
-- Existing active rows with expires_at NULL remain legacy non-expiring grants.
-- Phase 2 (points_system_lockdown.sql) closes direct reads of vip_names after
-- the application patch is deployed.

begin;

alter table public.vip_names
  add column if not exists expires_at timestamptz;

-- RLS does not stop TRUNCATE. Remove write/DDL-adjacent table privileges from
-- public browser roles while preserving the current SELECT path until Phase 2.
revoke insert, update, delete, truncate, references, trigger
  on table public.vip_names from public, anon, authenticated;

-- Public VIP surfaces need only the name/emoji/badge that the site displays.
-- `name` is the PUBLIC label (custom name, falling back to the old display name),
-- not the private account name column. No email or auth user id is projected.
create or replace view public.jc_vip_names_public
with (security_barrier = true)
as
select
  coalesce(nullif(pg_catalog.btrim(v.display_name), ''), nullif(pg_catalog.btrim(v.name), '')) as name,
  coalesce(nullif(pg_catalog.btrim(v.display_name), ''), nullif(pg_catalog.btrim(v.name), '')) as display_name,
  nullif(pg_catalog.btrim(v.emoji), '') as emoji,
  'VIP'::text as badge
from public.vip_names as v
where v.active is true
  and (v.expires_at is null or v.expires_at > pg_catalog.statement_timestamp());

revoke all on table public.jc_vip_names_public from public, anon, authenticated;
grant select on table public.jc_vip_names_public to anon, authenticated;

-- Own-account VIP check. The auth user's email is read inside this function;
-- callers cannot pass another person's email or user id, and the function
-- returns only the caller's own public display fields.
create or replace function public.jc_my_vip_status()
returns jsonb
language sql
stable
security definer
set search_path = pg_catalog, public
as $function$
  select coalesce(
    (
      select jsonb_build_object(
        'vip', true,
        'name', coalesce(nullif(pg_catalog.btrim(v.display_name), ''), nullif(pg_catalog.btrim(v.name), '')),
        'display_name', coalesce(nullif(pg_catalog.btrim(v.display_name), ''), nullif(pg_catalog.btrim(v.name), '')),
        'emoji', coalesce(nullif(pg_catalog.btrim(v.emoji), ''), ''),
        'badge', 'VIP'
      )
      from auth.users as u
      join public.vip_names as v on pg_catalog.lower(v.email) = pg_catalog.lower(u.email)
      where u.id = auth.uid()
        and v.active is true
        and (v.expires_at is null or v.expires_at > pg_catalog.statement_timestamp())
      limit 1
    ),
    jsonb_build_object('vip', false, 'name', null, 'display_name', null, 'emoji', null, 'badge', null)
  );
$function$;

revoke all on function public.jc_my_vip_status() from public, anon, authenticated, service_role;
grant execute on function public.jc_my_vip_status() to authenticated;

create table if not exists public.jc_subscription_grants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_code text not null check (plan_code in ('monthly', 'q3', 'h6', 'm10', 'annual', 'free_month')),
  source text not null check (source in ('admin', 'admin_gift', 'vodafone_cash', 'points_redemption')),
  source_reference text not null check (pg_catalog.char_length(pg_catalog.btrim(source_reference)) between 1 and 160),
  list_price_egp integer not null check (list_price_egp >= 0),
  payment_status text not null check (payment_status in ('manual_grant', 'paid', 'not_required')),
  points_awarded integer not null check (points_awarded >= 0),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  status text not null default 'active' check (status in ('active', 'cancelled')),
  created_by uuid references auth.users(id) on delete set null,
  -- Used only by a free-month redemption so a mistaken redemption can restore
  -- the exact VIP state that existed before it was applied.
  prior_vip_active boolean,
  prior_vip_expires_at timestamptz,
  created_at timestamptz not null default now(),
  constraint jc_subscription_grants_source_payment_check check (
    (source = 'admin' and payment_status = 'manual_grant' and plan_code in ('monthly', 'annual'))
    or (source = 'vodafone_cash' and payment_status = 'paid' and plan_code in ('monthly', 'annual'))
    or (source = 'points_redemption' and payment_status = 'not_required' and plan_code = 'free_month')
  ),
  constraint jc_subscription_grants_plan_values_check check (
    (plan_code = 'monthly' and list_price_egp = 20 and points_awarded = 10)
    or (plan_code = 'annual' and list_price_egp = 240 and points_awarded = 50)
    or (plan_code = 'free_month' and list_price_egp = 0 and points_awarded = 0)
  ),
  constraint jc_subscription_grants_admin_actor_check check (source <> 'admin' or created_by is not null)
);
create unique index if not exists jc_subscription_grants_source_reference_uidx
  on public.jc_subscription_grants(source, source_reference);
create index if not exists jc_subscription_grants_user_created_idx
  on public.jc_subscription_grants(user_id, created_at desc);
create index if not exists jc_subscription_grants_user_ends_idx
  on public.jc_subscription_grants(user_id, ends_at desc);

create table if not exists public.subscription_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('monthly', 'annual')),
  amount_egp integer not null,
  sender_number text not null check (pg_catalog.char_length(pg_catalog.btrim(sender_number)) between 7 and 32),
  reference text not null check (pg_catalog.char_length(pg_catalog.btrim(reference)) between 1 and 200),
  idempotency_key uuid not null default gen_random_uuid() unique,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  requested_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  subscription_grant_id uuid references public.jc_subscription_grants(id) on delete restrict,
  constraint subscription_requests_amount_check check (
    (plan = 'monthly' and amount_egp = 20)
    or (plan = 'annual' and amount_egp = 240)
  ),
  constraint subscription_requests_review_state_check check (
    (status = 'pending' and reviewed_at is null and reviewed_by is null and subscription_grant_id is null)
    or (status = 'approved' and reviewed_at is not null and reviewed_by is not null and subscription_grant_id is not null)
    or (status = 'rejected' and reviewed_at is not null and reviewed_by is not null and subscription_grant_id is null)
  )
);
create unique index if not exists subscription_requests_one_pending_per_user_uidx
  on public.subscription_requests(user_id) where status = 'pending';
create index if not exists subscription_requests_pending_date_idx
  on public.subscription_requests(requested_at, id) where status = 'pending';
create unique index if not exists subscription_requests_grant_uidx
  on public.subscription_requests(subscription_grant_id) where subscription_grant_id is not null;

create table if not exists public.jc_point_redemptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  reward_type text not null check (reward_type in ('free_month', 'cashback_10_egp', 'cashback_20_egp')),
  points_cost smallint not null default 30 check (points_cost = 30),
  cash_amount_egp integer not null,
  status text not null check (status in ('applied', 'pending_payout', 'settled', 'cancelled')),
  idempotency_key uuid not null,
  subscription_grant_id uuid references public.jc_subscription_grants(id) on delete set null,
  requested_at timestamptz not null default now(),
  settled_at timestamptz,
  settled_by uuid references auth.users(id) on delete set null,
  settlement_reference text check (settlement_reference is null or pg_catalog.char_length(settlement_reference) <= 200),
  constraint jc_point_redemptions_reward_status_check check (
    (reward_type = 'free_month' and cash_amount_egp = 0 and status in ('applied', 'cancelled'))
    or (reward_type = 'cashback_10_egp' and cash_amount_egp = 10 and status in ('pending_payout', 'settled', 'cancelled'))
    or (reward_type = 'cashback_20_egp' and cash_amount_egp = 20 and status in ('pending_payout', 'settled', 'cancelled'))
  ),
  constraint jc_point_redemptions_subscription_check check (
    (reward_type = 'free_month' and subscription_grant_id is not null)
    or (reward_type in ('cashback_10_egp', 'cashback_20_egp') and subscription_grant_id is null)
  ),
  constraint jc_point_redemptions_settlement_check check (
    (status = 'settled' and settled_at is not null and settled_by is not null)
    or (status <> 'settled' and settled_at is null and settled_by is null)
  ),
  unique (user_id, idempotency_key)
);
create index if not exists jc_point_redemptions_pending_idx
  on public.jc_point_redemptions(status, requested_at)
  where status = 'pending_payout';
create index if not exists jc_point_redemptions_user_requested_idx
  on public.jc_point_redemptions(user_id, requested_at desc);

create table if not exists public.jc_points_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_type text not null check (entry_type in ('subscription_award', 'redemption', 'reversal', 'adjustment')),
  points_delta integer not null check (points_delta <> 0),
  subscription_grant_id uuid references public.jc_subscription_grants(id) on delete set null,
  redemption_id uuid references public.jc_point_redemptions(id) on delete set null,
  related_entry_id uuid references public.jc_points_ledger(id) on delete restrict,
  source_reference text not null check (pg_catalog.char_length(pg_catalog.btrim(source_reference)) between 1 and 200),
  reason text check (reason is null or pg_catalog.char_length(reason) <= 300),
  details jsonb not null default '{}'::jsonb check (pg_catalog.jsonb_typeof(details) = 'object'),
  created_at timestamptz not null default now(),
  constraint jc_points_ledger_shape_check check (
    (entry_type = 'subscription_award' and points_delta > 0 and subscription_grant_id is not null and redemption_id is null and related_entry_id is null)
    or (entry_type = 'redemption' and points_delta < 0 and redemption_id is not null and related_entry_id is null)
    or (entry_type = 'reversal' and related_entry_id is not null and subscription_grant_id is null and redemption_id is null)
    or (entry_type = 'adjustment' and related_entry_id is null)
  )
);
create unique index if not exists jc_points_ledger_source_reference_uidx
  on public.jc_points_ledger(user_id, source_reference);
create unique index if not exists jc_points_ledger_subscription_award_uidx
  on public.jc_points_ledger(subscription_grant_id)
  where entry_type = 'subscription_award' and subscription_grant_id is not null;
create unique index if not exists jc_points_ledger_redemption_uidx
  on public.jc_points_ledger(redemption_id)
  where entry_type = 'redemption' and redemption_id is not null;
create unique index if not exists jc_points_ledger_reversal_uidx
  on public.jc_points_ledger(related_entry_id)
  where entry_type = 'reversal' and related_entry_id is not null;
create index if not exists jc_points_ledger_user_created_idx
  on public.jc_points_ledger(user_id, created_at, id);

alter table public.subscription_requests enable row level security;
alter table public.jc_point_redemptions enable row level security;
alter table public.jc_points_ledger enable row level security;

revoke all on table public.subscription_requests, public.jc_subscription_grants, public.jc_point_redemptions, public.jc_points_ledger
  from public, anon, authenticated, service_role;
grant select on table public.subscription_requests, public.jc_subscription_grants, public.jc_point_redemptions, public.jc_points_ledger
  to authenticated;
-- The owner-only Edge Functions need reads of pending account subscription requests and cash obligations.
grant select on table public.subscription_requests, public.jc_subscription_grants, public.jc_point_redemptions
  to service_role;

drop policy if exists "Users read own subscription requests" on public.subscription_requests;
create policy "Users read own subscription requests"
  on public.subscription_requests for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users read own subscription grants" on public.jc_subscription_grants;
create policy "Users read own subscription grants"
  on public.jc_subscription_grants for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists "Users read own point redemptions" on public.jc_point_redemptions;
create policy "Users read own point redemptions"
  on public.jc_point_redemptions for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists "Users read own points ledger" on public.jc_points_ledger;
create policy "Users read own points ledger"
  on public.jc_points_ledger for select to authenticated
  using (user_id = (select auth.uid()));

-- One authenticated read returns the current balance and the full immutable
-- history, including each entry's running balance after that entry.
create or replace view public.jc_points_overview
with (security_invoker = true, security_barrier = true)
as
with own_entries as (
  select
    l.id,
    l.user_id,
    l.entry_type,
    l.points_delta,
    l.created_at,
    sum(l.points_delta) over (
      order by l.created_at, l.id
      rows between unbounded preceding and current row
    )::integer as balance_after,
    l.subscription_grant_id,
    s.plan_code,
    s.source as subscription_source,
    s.list_price_egp,
    s.payment_status,
    l.redemption_id,
    r.reward_type,
    r.cash_amount_egp,
    r.status as redemption_status,
    r.requested_at,
    r.settled_at,
    r.settlement_reference,
    l.related_entry_id,
    l.reason,
    l.details
  from public.jc_points_ledger as l
  left join public.jc_subscription_grants as s on s.id = l.subscription_grant_id
  left join public.jc_point_redemptions as r on r.id = l.redemption_id
  where l.user_id = (select auth.uid())
)
select
  (select auth.uid()) as user_id,
  coalesce((select o.balance_after from own_entries as o order by o.created_at desc, o.id desc limit 1), 0)::integer as balance,
  coalesce(
    (
      select jsonb_agg(
        jsonb_build_object(
          'id', o.id,
          'entry_type', o.entry_type,
          'points_delta', o.points_delta,
          'balance_after', o.balance_after,
          'created_at', o.created_at,
          'subscription_grant_id', o.subscription_grant_id,
          'plan_code', o.plan_code,
          'subscription_source', o.subscription_source,
          'list_price_egp', o.list_price_egp,
          'payment_status', o.payment_status,
          'redemption_id', o.redemption_id,
          'reward_type', o.reward_type,
          'cash_amount_egp', o.cash_amount_egp,
          'redemption_status', o.redemption_status,
          'requested_at', o.requested_at,
          'settled_at', o.settled_at,
          'settlement_reference', o.settlement_reference,
          'related_entry_id', o.related_entry_id,
          'reason', o.reason,
          'details', o.details
        ) order by o.created_at, o.id
      )
      from own_entries as o
    ),
    '[]'::jsonb
  ) as history;

revoke all on table public.jc_points_overview from public, anon, authenticated;
grant select on table public.jc_points_overview to authenticated;

create or replace function public.jc_grant_subscription(
  p_user_id uuid,
  p_plan text,
  p_source text,
  p_source_reference text,
  p_actor_user_id uuid default null,
  p_display_name text default null,
  p_emoji text default null
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_source text := pg_catalog.lower(pg_catalog.btrim(coalesce(p_source, '')));
  v_plan text := pg_catalog.lower(pg_catalog.btrim(coalesce(p_plan, '')));
  v_reference text := pg_catalog.btrim(coalesce(p_source_reference, ''));
  v_email text;
  v_metadata jsonb;
  v_account_name text;
  v_display_name text;
  v_emoji text;
  v_price integer;
  v_points integer;
  v_duration interval;
  v_payment_status text;
  v_now timestamptz := pg_catalog.statement_timestamp();
  v_start timestamptz;
  v_end timestamptz;
  v_new_expires_at timestamptz;
  v_vip_id bigint;
  v_vip_active boolean;
  v_vip_expires_at timestamptz;
  v_grant_id uuid;
  v_existing public.jc_subscription_grants%rowtype;
  v_balance integer;
begin
  if p_user_id is null or v_reference = '' or pg_catalog.char_length(v_reference) > 160 then
    return jsonb_build_object('ok', false, 'error', 'invalid_request');
  end if;
  if v_source not in ('admin', 'vodafone_cash') then
    return jsonb_build_object('ok', false, 'error', 'invalid_source');
  end if;
  if v_plan = 'monthly' then
    v_price := 20;
    v_points := 10;
    v_duration := interval '1 month';
  elsif v_plan = 'annual' then
    v_price := 240;
    v_points := 50;
    v_duration := interval '12 months';
  else
    return jsonb_build_object('ok', false, 'error', 'invalid_plan');
  end if;
  if v_source = 'admin' then
    if p_actor_user_id is null or not exists (
      select 1 from public.admin_roles as ar
      where ar.user_id = p_actor_user_id and ar.role = 'owner'
    ) then
      return jsonb_build_object('ok', false, 'error', 'not_authorized');
    end if;
    v_payment_status := 'manual_grant';
  else
    -- This function is callable only by service_role. The future Vodafone Cash
    -- handler must verify payment before calling the same grant path.
    v_payment_status := 'paid';
  end if;

  select pg_catalog.lower(pg_catalog.btrim(u.email)), u.raw_user_meta_data
    into v_email, v_metadata
  from auth.users as u
  where u.id = p_user_id
  for update;
  if not found or v_email is null or v_email = '' then
    return jsonb_build_object('ok', false, 'error', 'account_email_missing');
  end if;

  select s.* into v_existing
  from public.jc_subscription_grants as s
  where s.source = v_source and s.source_reference = v_reference
  for update;
  if found then
    if v_existing.user_id <> p_user_id or v_existing.plan_code <> v_plan then
      return jsonb_build_object('ok', false, 'error', 'idempotency_conflict');
    end if;
    select coalesce(pg_catalog.sum(l.points_delta), 0)::integer into v_balance
    from public.jc_points_ledger as l where l.user_id = p_user_id;
    return jsonb_build_object(
      'ok', true,
      'idempotent', true,
      'subscription_id', v_existing.id,
      'points_awarded', v_existing.points_awarded,
      'balance', v_balance,
      'starts_at', v_existing.starts_at,
      'ends_at', v_existing.ends_at,
      'payment_status', v_existing.payment_status
    );
  end if;

  v_account_name := coalesce(
    nullif(pg_catalog.btrim(v_metadata ->> 'full_name'), ''),
    nullif(pg_catalog.btrim(v_metadata ->> 'name'), ''),
    pg_catalog.split_part(v_email, '@', 1)
  );
  v_display_name := nullif(pg_catalog.btrim(coalesce(p_display_name, '')), '');
  v_emoji := nullif(pg_catalog.btrim(coalesce(p_emoji, '')), '');
  if v_display_name is null then
    return jsonb_build_object('ok', false, 'error', 'display_name_required');
  end if;
  if pg_catalog.char_length(v_display_name) > 60 or pg_catalog.char_length(coalesce(v_emoji, '')) > 16 then
    return jsonb_build_object('ok', false, 'error', 'display_value_too_long');
  end if;

  select v.id, v.active, v.expires_at
    into v_vip_id, v_vip_active, v_vip_expires_at
  from public.vip_names as v
  where pg_catalog.lower(v.email) = v_email
  for update;
  if found and v_vip_active is true and v_vip_expires_at is null then
    -- Preserve old/manual non-expiring VIP access. A new subscription is still
    -- recorded and earns points, but it must not silently shorten legacy access.
    v_start := v_now;
    v_end := v_now + v_duration;
    v_new_expires_at := null;
  elsif found and v_vip_expires_at > v_now then
    -- Extend from the existing term end even if an admin has temporarily
    -- hidden the VIP row; never consume days that were already paid for.
    v_start := v_vip_expires_at;
    v_end := v_start + v_duration;
    v_new_expires_at := v_end;
  else
    v_start := v_now;
    v_end := v_now + v_duration;
    v_new_expires_at := v_end;
  end if;

  insert into public.jc_subscription_grants (
    user_id, plan_code, source, source_reference, list_price_egp,
    payment_status, points_awarded, starts_at, ends_at, created_by
  ) values (
    p_user_id, v_plan, v_source, v_reference, v_price,
    v_payment_status, v_points, v_start, v_end,
    case when v_source = 'admin' then p_actor_user_id else null end
  )
  on conflict (source, source_reference) do nothing
  returning id into v_grant_id;

  if v_grant_id is null then
    select s.* into v_existing
    from public.jc_subscription_grants as s
    where s.source = v_source and s.source_reference = v_reference
    for update;
    if not found or v_existing.user_id <> p_user_id or v_existing.plan_code <> v_plan then
      return jsonb_build_object('ok', false, 'error', 'idempotency_conflict');
    end if;
    select coalesce(pg_catalog.sum(l.points_delta), 0)::integer into v_balance
    from public.jc_points_ledger as l where l.user_id = p_user_id;
    return jsonb_build_object(
      'ok', true,
      'idempotent', true,
      'subscription_id', v_existing.id,
      'points_awarded', v_existing.points_awarded,
      'balance', v_balance,
      'starts_at', v_existing.starts_at,
      'ends_at', v_existing.ends_at,
      'payment_status', v_existing.payment_status
    );
  end if;

  insert into public.vip_names as current_vip (name, email, display_name, emoji, active, expires_at)
  values (v_account_name, v_email, v_display_name, v_emoji, true, v_new_expires_at)
  on conflict (pg_catalog.lower(email)) where email is not null
  do update set
    name = excluded.name,
    email = excluded.email,
    display_name = excluded.display_name,
    emoji = excluded.emoji,
    active = true,
    expires_at = case
      when current_vip.active is true and current_vip.expires_at is null then null
      else excluded.expires_at
    end;

  insert into public.jc_points_ledger (
    user_id, entry_type, points_delta, subscription_grant_id,
    source_reference, details
  ) values (
    p_user_id, 'subscription_award', v_points, v_grant_id,
    v_source || ':' || v_reference,
    jsonb_build_object(
      'plan_code', v_plan,
      'list_price_egp', v_price,
      'payment_status', v_payment_status,
      'source', v_source
    )
  );

  select coalesce(pg_catalog.sum(l.points_delta), 0)::integer into v_balance
  from public.jc_points_ledger as l where l.user_id = p_user_id;
  return jsonb_build_object(
    'ok', true,
    'idempotent', false,
    'subscription_id', v_grant_id,
    'points_awarded', v_points,
    'balance', v_balance,
    'starts_at', v_start,
    'ends_at', v_end,
    'payment_status', v_payment_status
  );
end;
$function$;

create or replace function public.jc_redeem_points(
  p_reward text,
  p_idempotency_key uuid
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_user_id uuid := auth.uid();
  v_email text;
  v_reward text := pg_catalog.lower(pg_catalog.btrim(coalesce(p_reward, '')));
  v_now timestamptz := pg_catalog.statement_timestamp();
  v_balance integer;
  v_existing public.jc_point_redemptions%rowtype;
  v_redemption_id uuid := gen_random_uuid();
  v_grant_id uuid;
  v_vip_id bigint;
  v_vip_active boolean;
  v_vip_expires_at timestamptz;
  v_start timestamptz;
  v_end timestamptz;
  v_account_name text;
  v_metadata jsonb;
begin
  if v_user_id is null then
    return jsonb_build_object('ok', false, 'error', 'sign_in_required');
  end if;
  if p_idempotency_key is null then
    return jsonb_build_object('ok', false, 'error', 'idempotency_key_required');
  end if;
  if v_reward not in ('free_month', 'cashback_10_egp', 'cashback_20_egp') then
    return jsonb_build_object('ok', false, 'error', 'invalid_reward');
  end if;

  select pg_catalog.lower(pg_catalog.btrim(u.email)), u.raw_user_meta_data
    into v_email, v_metadata
  from auth.users as u
  where u.id = v_user_id
  for update;
  if not found or v_email is null or v_email = '' then
    return jsonb_build_object('ok', false, 'error', 'account_email_missing');
  end if;

  select r.* into v_existing
  from public.jc_point_redemptions as r
  where r.user_id = v_user_id and r.idempotency_key = p_idempotency_key
  for update;
  if found then
    if v_existing.reward_type <> v_reward then
      return jsonb_build_object('ok', false, 'error', 'idempotency_conflict');
    end if;
    select coalesce(pg_catalog.sum(l.points_delta), 0)::integer into v_balance
    from public.jc_points_ledger as l where l.user_id = v_user_id;
    return jsonb_build_object(
      'ok', true,
      'idempotent', true,
      'redemption_id', v_existing.id,
      'reward_type', v_existing.reward_type,
      'points_cost', v_existing.points_cost,
      'cash_amount_egp', v_existing.cash_amount_egp,
      'status', v_existing.status,
      'balance', v_balance
    );
  end if;

  select coalesce(pg_catalog.sum(l.points_delta), 0)::integer into v_balance
  from public.jc_points_ledger as l where l.user_id = v_user_id;
  if v_balance < 30 then
    return jsonb_build_object('ok', false, 'error', 'insufficient_points', 'balance', v_balance);
  end if;

  if v_reward = 'free_month' then
    select v.id, v.active, v.expires_at
      into v_vip_id, v_vip_active, v_vip_expires_at
    from public.vip_names as v
    where pg_catalog.lower(v.email) = v_email
    for update;
    if not found then
      return jsonb_build_object('ok', false, 'error', 'vip_record_not_found');
    end if;
    if v_vip_active is true and v_vip_expires_at is null then
      return jsonb_build_object('ok', false, 'error', 'already_permanent_vip', 'balance', v_balance);
    end if;

    if v_vip_expires_at > v_now then
      v_start := v_vip_expires_at;
    else
      v_start := v_now;
    end if;
    v_end := v_start + interval '1 month';
    v_account_name := coalesce(
      nullif(pg_catalog.btrim(v_metadata ->> 'full_name'), ''),
      nullif(pg_catalog.btrim(v_metadata ->> 'name'), ''),
      pg_catalog.split_part(v_email, '@', 1)
    );

    insert into public.jc_subscription_grants (
      user_id, plan_code, source, source_reference, list_price_egp,
      payment_status, points_awarded, starts_at, ends_at, created_by,
      prior_vip_active, prior_vip_expires_at
    ) values (
      v_user_id, 'free_month', 'points_redemption', v_redemption_id::text, 0,
      'not_required', 0, v_start, v_end, v_user_id,
      v_vip_active, v_vip_expires_at
    ) returning id into v_grant_id;

    insert into public.jc_point_redemptions (
      id, user_id, reward_type, points_cost, cash_amount_egp, status,
      idempotency_key, subscription_grant_id
    ) values (
      v_redemption_id, v_user_id, 'free_month', 30, 0, 'applied',
      p_idempotency_key, v_grant_id
    );

    update public.vip_names
      set active = true, expires_at = v_end
      where id = v_vip_id;

    insert into public.jc_points_ledger (
      user_id, entry_type, points_delta, subscription_grant_id,
      redemption_id, source_reference, details
    ) values (
      v_user_id, 'redemption', -30, v_grant_id,
      v_redemption_id, 'redemption:' || v_redemption_id::text,
      jsonb_build_object('reward_type', 'free_month', 'points_cost', 30)
    );
  else
    insert into public.jc_point_redemptions (
      id, user_id, reward_type, points_cost, cash_amount_egp, status, idempotency_key
    ) values (
      v_redemption_id, v_user_id, 'cashback_10_egp', 30, 10, 'pending_payout', p_idempotency_key
    );

    insert into public.jc_points_ledger (
      user_id, entry_type, points_delta, redemption_id, source_reference, details
    ) values (
      v_user_id, 'redemption', -30, v_redemption_id,
      'redemption:' || v_redemption_id::text,
      jsonb_build_object('reward_type', 'cashback_10_egp', 'cash_amount_egp', 10, 'status', 'pending_payout')
    );
  end if;

  select coalesce(pg_catalog.sum(l.points_delta), 0)::integer into v_balance
  from public.jc_points_ledger as l where l.user_id = v_user_id;
  return jsonb_build_object(
    'ok', true,
    'idempotent', false,
    'redemption_id', v_redemption_id,
    'reward_type', v_reward,
    'points_cost', 30,
    'cash_amount_egp', case when v_reward = 'cashback_10_egp' then 10 else 0 end,
    'status', case when v_reward = 'cashback_10_egp' then 'pending_payout' else 'applied' end,
    'balance', v_balance
  );
end;
$function$;

create or replace function public.jc_create_subscription_request(
  p_plan text,
  p_amount_egp integer,
  p_sender_number text,
  p_reference text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_user_id uuid := auth.uid();
  v_plan text := pg_catalog.lower(pg_catalog.btrim(coalesce(p_plan, '')));
  v_sender_number text := pg_catalog.btrim(coalesce(p_sender_number, ''));
  v_reference text := pg_catalog.btrim(coalesce(p_reference, ''));
  v_digits text;
  v_existing public.subscription_requests%rowtype;
  v_request public.subscription_requests%rowtype;
  v_expected_amount integer;
begin
  if v_user_id is null then
    return jsonb_build_object('ok', false, 'error', 'sign_in_required');
  end if;
  if v_plan = 'monthly' then
    v_expected_amount := 20;
  elsif v_plan = 'annual' then
    v_expected_amount := 240;
  else
    return jsonb_build_object('ok', false, 'error', 'invalid_plan');
  end if;
  if p_amount_egp is distinct from v_expected_amount then
    return jsonb_build_object('ok', false, 'error', 'amount_mismatch', 'expected_amount_egp', v_expected_amount);
  end if;
  v_digits := pg_catalog.regexp_replace(v_sender_number, '[^0-9]', '', 'g');
  if pg_catalog.char_length(v_sender_number) < 7
     or pg_catalog.char_length(v_sender_number) > 32
     or v_sender_number !~ '^[+0-9][0-9() -]*$'
     or pg_catalog.char_length(v_digits) not between 7 and 15 then
    return jsonb_build_object('ok', false, 'error', 'invalid_sender_number');
  end if;
  if v_reference = '' or pg_catalog.char_length(v_reference) > 200 then
    return jsonb_build_object('ok', false, 'error', 'invalid_transaction_reference');
  end if;

  -- Serializes two simultaneous submissions for the same auth account.
  perform 1 from auth.users as u where u.id = v_user_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'account_not_found');
  end if;
  select r.* into v_existing
  from public.subscription_requests as r
  where r.user_id = v_user_id and r.status = 'pending'
  for update;
  if found then
    if v_existing.plan = v_plan
       and v_existing.amount_egp = v_expected_amount
       and v_existing.sender_number = v_sender_number
       and v_existing.reference = v_reference then
      return jsonb_build_object(
        'ok', true, 'idempotent', true,
        'request_id', v_existing.id,
        'plan', v_existing.plan,
        'amount_egp', v_existing.amount_egp,
        'status', v_existing.status,
        'requested_at', v_existing.requested_at
      );
    end if;
    return jsonb_build_object('ok', false, 'error', 'pending_request_exists', 'request_id', v_existing.id);
  end if;

  insert into public.subscription_requests (user_id, plan, amount_egp, sender_number, reference)
  values (v_user_id, v_plan, v_expected_amount, v_sender_number, v_reference)
  returning * into v_request;
  return jsonb_build_object(
    'ok', true, 'idempotent', false,
    'request_id', v_request.id,
    'plan', v_request.plan,
    'amount_egp', v_request.amount_egp,
    'status', v_request.status,
    'requested_at', v_request.requested_at
  );
end;
$function$;

create or replace function public.jc_list_pending_subscription_requests()
returns table (
  request_id uuid,
  user_id uuid,
  user_email text,
  account_display_name text,
  plan text,
  amount_egp integer,
  sender_number text,
  reference text,
  requested_at timestamptz,
  status text
)
language sql
stable
security definer
set search_path = pg_catalog, public
as $function$
  select
    r.id,
    r.user_id,
    u.email,
    coalesce(
      nullif(pg_catalog.btrim(u.raw_user_meta_data ->> 'full_name'), ''),
      nullif(pg_catalog.btrim(u.raw_user_meta_data ->> 'name'), ''),
      pg_catalog.split_part(coalesce(u.email, ''), '@', 1)
    ),
    r.plan,
    r.amount_egp,
    r.sender_number,
    r.reference,
    r.requested_at,
    r.status
  from public.subscription_requests as r
  join auth.users as u on u.id = r.user_id
  where r.status = 'pending'
  order by r.requested_at asc, r.id asc;
$function$;

create or replace function public.jc_approve_subscription_request(
  p_request_id uuid,
  p_actor_user_id uuid
)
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

create or replace function public.jc_reject_subscription_request(
  p_request_id uuid,
  p_actor_user_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_user_id uuid;
  v_request public.subscription_requests%rowtype;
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
  perform 1 from auth.users as u where u.id = v_user_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'account_not_found');
  end if;
  select r.* into v_request
  from public.subscription_requests as r where r.id = p_request_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'request_not_found');
  end if;
  if v_request.status = 'rejected' then
    return jsonb_build_object('ok', true, 'idempotent', true, 'request_id', v_request.id, 'status', 'rejected');
  end if;
  if v_request.status <> 'pending' then
    return jsonb_build_object('ok', false, 'error', 'request_not_pending');
  end if;

  update public.subscription_requests
  set status = 'rejected',
      reviewed_at = pg_catalog.statement_timestamp(),
      reviewed_by = p_actor_user_id
  where id = p_request_id;
  return jsonb_build_object('ok', true, 'idempotent', false, 'request_id', p_request_id, 'status', 'rejected');
end;
$function$;

create or replace function public.jc_list_pending_cash_redemptions()
returns table (
  redemption_id uuid,
  user_id uuid,
  user_email text,
  points_cost smallint,
  amount_egp integer,
  requested_at timestamptz,
  status text
)
language sql
stable
security definer
set search_path = pg_catalog, public
as $function$
  select r.id, r.user_id, u.email, r.points_cost, r.cash_amount_egp, r.requested_at, r.status
  from public.jc_point_redemptions as r
  left join auth.users as u on u.id = r.user_id
  where r.reward_type in ('cashback_10_egp', 'cashback_20_egp')
    and r.status = 'pending_payout'
  order by r.requested_at asc, r.id asc;
$function$;

revoke all on function public.jc_list_pending_cash_redemptions() from public, anon, authenticated, service_role;
grant execute on function public.jc_list_pending_cash_redemptions() to service_role;

create or replace function public.jc_settle_cash_redemption(
  p_redemption_id uuid,
  p_actor_user_id uuid,
  p_payment_reference text default null
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_redemption public.jc_point_redemptions%rowtype;
  v_reference text := nullif(pg_catalog.btrim(coalesce(p_payment_reference, '')), '');
begin
  if p_actor_user_id is null or not exists (
    select 1 from public.admin_roles as ar
    where ar.user_id = p_actor_user_id and ar.role = 'owner'
  ) then
    return jsonb_build_object('ok', false, 'error', 'not_authorized');
  end if;
  if p_redemption_id is null then
    return jsonb_build_object('ok', false, 'error', 'redemption_id_required');
  end if;
  if pg_catalog.char_length(coalesce(v_reference, '')) > 200 then
    return jsonb_build_object('ok', false, 'error', 'payment_reference_too_long');
  end if;

  select r.* into v_redemption
  from public.jc_point_redemptions as r
  where r.id = p_redemption_id
  for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'redemption_not_found');
  end if;
  if v_redemption.reward_type not in ('cashback_10_egp', 'cashback_20_egp') then
    return jsonb_build_object('ok', false, 'error', 'not_cashback');
  end if;
  if v_redemption.status = 'settled' then
    return jsonb_build_object('ok', true, 'idempotent', true, 'redemption_id', v_redemption.id, 'status', 'settled');
  end if;
  if v_redemption.status <> 'pending_payout' then
    return jsonb_build_object('ok', false, 'error', 'payout_not_pending');
  end if;

  update public.jc_point_redemptions
  set status = 'settled',
      settled_at = pg_catalog.statement_timestamp(),
      settled_by = p_actor_user_id,
      settlement_reference = v_reference
  where id = p_redemption_id;

  return jsonb_build_object(
    'ok', true,
    'idempotent', false,
    'redemption_id', p_redemption_id,
    'user_id', v_redemption.user_id,
    'cash_amount_egp', v_redemption.cash_amount_egp,
    'status', 'settled',
    'settled_at', pg_catalog.statement_timestamp(),
    'payment_reference', v_reference
  );
end;
$function$;

create or replace function public.jc_reverse_points_entry(
  p_entry_id uuid,
  p_actor_user_id uuid,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_entry public.jc_points_ledger%rowtype;
  v_user_email text;
  v_reason text := pg_catalog.btrim(coalesce(p_reason, ''));
  v_redemption public.jc_point_redemptions%rowtype;
  v_grant public.jc_subscription_grants%rowtype;
  v_vip_id bigint;
  v_vip_active boolean;
  v_vip_expires_at timestamptz;
  v_balance integer;
begin
  if p_actor_user_id is null or not exists (
    select 1 from public.admin_roles as ar
    where ar.user_id = p_actor_user_id and ar.role = 'owner'
  ) then
    return jsonb_build_object('ok', false, 'error', 'not_authorized');
  end if;
  if p_entry_id is null or v_reason = '' or pg_catalog.char_length(v_reason) > 300 then
    return jsonb_build_object('ok', false, 'error', 'entry_and_reason_required');
  end if;

  select l.* into v_entry
  from public.jc_points_ledger as l
  where l.id = p_entry_id
  for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'entry_not_found');
  end if;
  if v_entry.entry_type = 'reversal' then
    return jsonb_build_object('ok', false, 'error', 'cannot_reverse_reversal');
  end if;
  if exists (
    select 1 from public.jc_points_ledger as l
    where l.entry_type = 'reversal' and l.related_entry_id = p_entry_id
  ) then
    return jsonb_build_object('ok', false, 'error', 'already_reversed');
  end if;

  perform 1 from auth.users as u where u.id = v_entry.user_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'account_not_found');
  end if;

  if v_entry.entry_type = 'redemption' then
    select r.* into v_redemption
    from public.jc_point_redemptions as r
    where r.id = v_entry.redemption_id
    for update;
    if not found then
      return jsonb_build_object('ok', false, 'error', 'redemption_not_found');
    end if;
    if v_redemption.reward_type in ('cashback_10_egp', 'cashback_20_egp') then
      if v_redemption.status = 'settled' then
        return jsonb_build_object('ok', false, 'error', 'payout_already_settled');
      end if;
      if v_redemption.status <> 'pending_payout' then
        return jsonb_build_object('ok', false, 'error', 'redemption_not_pending');
      end if;
      update public.jc_point_redemptions set status = 'cancelled' where id = v_redemption.id;
    elsif v_redemption.reward_type = 'free_month' then
      select s.* into v_grant
      from public.jc_subscription_grants as s
      where s.id = v_redemption.subscription_grant_id
      for update;
      if not found then
        return jsonb_build_object('ok', false, 'error', 'subscription_not_found');
      end if;
      select pg_catalog.lower(pg_catalog.btrim(u.email)) into v_user_email
      from auth.users as u where u.id = v_entry.user_id;
      select v.id, v.active, v.expires_at into v_vip_id, v_vip_active, v_vip_expires_at
      from public.vip_names as v
      where pg_catalog.lower(v.email) = v_user_email
      for update;
      if not found or v_vip_expires_at is distinct from v_grant.ends_at then
        return jsonb_build_object('ok', false, 'error', 'vip_entitlement_changed');
      end if;
      update public.vip_names
      set active = coalesce(v_grant.prior_vip_active, false),
          expires_at = v_grant.prior_vip_expires_at
      where id = v_vip_id;
      update public.jc_subscription_grants set status = 'cancelled' where id = v_grant.id;
      update public.jc_point_redemptions set status = 'cancelled' where id = v_redemption.id;
    end if;
  end if;

  insert into public.jc_points_ledger (
    user_id, entry_type, points_delta, related_entry_id, source_reference, reason, details
  ) values (
    v_entry.user_id, 'reversal', -v_entry.points_delta, v_entry.id,
    'reversal:' || v_entry.id::text, v_reason,
    jsonb_build_object('reverses_entry_id', v_entry.id, 'original_entry_type', v_entry.entry_type)
  );

  select coalesce(pg_catalog.sum(l.points_delta), 0)::integer into v_balance
  from public.jc_points_ledger as l where l.user_id = v_entry.user_id;
  return jsonb_build_object(
    'ok', true,
    'user_id', v_entry.user_id,
    'reversed_entry_id', v_entry.id,
    'points_delta', -v_entry.points_delta,
    'balance', v_balance,
    'vip_access_changed', coalesce(v_entry.entry_type = 'redemption' and v_redemption.reward_type = 'free_month', false)
  );
end;
$function$;

revoke all on function public.jc_grant_subscription(uuid, text, text, text, uuid, text, text) from public, anon, authenticated, service_role;
grant execute on function public.jc_grant_subscription(uuid, text, text, text, uuid, text, text) to service_role;
revoke all on function public.jc_create_subscription_request(text, integer, text, text) from public, anon, authenticated, service_role;
grant execute on function public.jc_create_subscription_request(text, integer, text, text) to authenticated;
revoke all on function public.jc_list_pending_subscription_requests() from public, anon, authenticated, service_role;
grant execute on function public.jc_list_pending_subscription_requests() to service_role;
revoke all on function public.jc_approve_subscription_request(uuid, uuid) from public, anon, authenticated, service_role;
grant execute on function public.jc_approve_subscription_request(uuid, uuid) to service_role;
revoke all on function public.jc_reject_subscription_request(uuid, uuid) from public, anon, authenticated, service_role;
grant execute on function public.jc_reject_subscription_request(uuid, uuid) to service_role;
revoke all on function public.jc_redeem_points(text, uuid) from public, anon, authenticated, service_role;
grant execute on function public.jc_redeem_points(text, uuid) to authenticated;
revoke all on function public.jc_settle_cash_redemption(uuid, uuid, text) from public, anon, authenticated, service_role;
grant execute on function public.jc_settle_cash_redemption(uuid, uuid, text) to service_role;
revoke all on function public.jc_reverse_points_entry(uuid, uuid, text) from public, anon, authenticated, service_role;
grant execute on function public.jc_reverse_points_entry(uuid, uuid, text) to service_role;

commit;
