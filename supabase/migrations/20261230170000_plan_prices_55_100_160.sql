-- New plan prices: 3 months 50 -> 55, 6 months 90 -> 100, 10 months 140 -> 160.
-- Monthly stays 20. Points awards are untouched (10 / 25 / 45 / 50).
--
-- The ladder lived in three places and two of them disagreed with the page: the
-- grant function priced the plans, the grants table enforced those prices in a
-- check constraint, and the request function only knew the monthly and annual
-- plans at all, so asking for 3, 6 or 10 months came back invalid_plan.

-- A grant records what was actually paid, so rows sold at the old prices stay
-- valid: the check accepts the price each plan has been sold at, and only the
-- grant function decides what a new one costs.
alter table public.jc_subscription_grants drop constraint if exists jc_subscription_grants_plan_values_check;
alter table public.jc_subscription_grants add constraint jc_subscription_grants_plan_values_check check (
     (plan_code = 'monthly'    and list_price_egp = 20           and points_awarded = 10)
  or (plan_code = 'q3'         and list_price_egp in (50, 55)    and points_awarded = 25)
  or (plan_code = 'h6'         and list_price_egp in (90, 100)   and points_awarded = 45)
  or (plan_code = 'm10'        and list_price_egp in (140, 160)  and points_awarded = any (array[50, 70]))
  or (plan_code = 'annual'     and list_price_egp = 240          and points_awarded = 50)
  or (plan_code = 'free_month' and list_price_egp = 0            and points_awarded = 0)
);


-- The request table carried its own copy of the ladder, and it only knew the
-- monthly and annual plans, so a 3, 6 or 10 month request was refused by the
-- table itself even after the function learned the plans.
alter table public.subscription_requests drop constraint if exists subscription_requests_plan_check;
alter table public.subscription_requests add constraint subscription_requests_plan_check
  check (plan = any (array['monthly', 'q3', 'h6', 'm10', 'annual']));

alter table public.subscription_requests drop constraint if exists subscription_requests_amount_check;
alter table public.subscription_requests add constraint subscription_requests_amount_check check (
     (plan = 'monthly' and amount_egp = 20)
  or (plan = 'q3'      and amount_egp = 55)
  or (plan = 'h6'      and amount_egp = 100)
  or (plan = 'm10'     and amount_egp = 160)
  or (plan = 'annual'  and amount_egp = 240)
);

CREATE OR REPLACE FUNCTION public.jc_grant_subscription(p_user_id uuid, p_plan text, p_source text, p_source_reference text, p_actor_user_id uuid DEFAULT NULL::uuid, p_display_name text DEFAULT NULL::text, p_emoji text DEFAULT NULL::text, p_days integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public'
AS $function$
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
    v_price := 20;  v_points := 10;  v_duration := interval '30 days';
  elsif v_plan = 'q3' then
    v_price := 55;  v_points := 25;  v_duration := interval '90 days';
  elsif v_plan = 'h6' then
    v_price := 100; v_points := 45;  v_duration := interval '180 days';
  elsif v_plan = 'm10' then
    v_price := 160; v_points := 50;  v_duration := interval '300 days';
  else
    -- The annual plan is retired: existing rows keep running, new grants cannot use it.
    return jsonb_build_object('ok', false, 'error', 'invalid_plan');
  end if;
  -- An owner can say "this one gets N days"; the plan still decides price and points.
  if p_days is not null then
    if p_days < 1 or p_days > 3650 then
      return jsonb_build_object('ok', false, 'error', 'invalid_days');
    end if;
    v_duration := pg_catalog.make_interval(days => p_days);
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
$function$
;

CREATE OR REPLACE FUNCTION public.jc_create_subscription_request(p_plan text, p_amount_egp integer, p_sender_number text, p_reference text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public'
AS $function$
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
  -- The ladder the page sells. The amount has to match the plan exactly, so a
  -- tampered page cannot buy a 10-month plan for the monthly price.
  if v_plan = 'monthly' then
    v_expected_amount := 20;
  elsif v_plan = 'q3' then
    v_expected_amount := 55;
  elsif v_plan = 'h6' then
    v_expected_amount := 100;
  elsif v_plan = 'm10' then
    v_expected_amount := 160;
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
$function$
;
