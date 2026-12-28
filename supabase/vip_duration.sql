-- Owner-chosen VIP durations, and a VIP status that reports the expiry date.
-- Additive: nothing existing is rewritten. Run after points_system_prepare.sql.

begin;

-- The new signature adds p_days, so the old one has to go or every call becomes ambiguous.
drop function if exists public.jc_grant_subscription(uuid, text, text, text, uuid, text, text);

create or replace function public.jc_grant_subscription(
  p_user_id uuid,
  p_plan text,
  p_source text,
  p_source_reference text,
  p_actor_user_id uuid default null,
  p_display_name text default null,
  p_emoji text default null,
  p_days integer default null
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
    v_price := 20;  v_points := 10;  v_duration := interval '30 days';
  elsif v_plan = 'q3' then
    v_price := 50;  v_points := 25;  v_duration := interval '90 days';
  elsif v_plan = 'h6' then
    v_price := 90;  v_points := 45;  v_duration := interval '180 days';
  elsif v_plan = 'm10' then
    v_price := 140; v_points := 70;  v_duration := interval '300 days';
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
$function$;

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
        'badge', 'VIP',
        'expires_at', v.expires_at
      )
      from auth.users as u
      join public.vip_names as v on pg_catalog.lower(v.email) = pg_catalog.lower(u.email)
      where u.id = auth.uid()
        and v.active is true
        and (v.expires_at is null or v.expires_at > pg_catalog.statement_timestamp())
      limit 1
    ),
    (
      -- A row that exists but has run out still answers, so the site can say it ended.
      select jsonb_build_object(
        'vip', false,
        'name', coalesce(nullif(pg_catalog.btrim(v.display_name), ''), nullif(pg_catalog.btrim(v.name), '')),
        'display_name', coalesce(nullif(pg_catalog.btrim(v.display_name), ''), nullif(pg_catalog.btrim(v.name), '')),
        'emoji', coalesce(nullif(pg_catalog.btrim(v.emoji), ''), ''),
        'badge', null,
        'expires_at', v.expires_at
      )
      from auth.users as u
      join public.vip_names as v on pg_catalog.lower(v.email) = pg_catalog.lower(u.email)
      where u.id = auth.uid()
        and v.expires_at is not null
        and v.expires_at <= pg_catalog.statement_timestamp()
      order by v.expires_at desc
      limit 1
    ),
    jsonb_build_object('vip', false, 'name', null, 'display_name', null, 'emoji', null, 'badge', null, 'expires_at', null)
  );
$function$;

revoke all on function public.jc_my_vip_status() from public, anon, authenticated, service_role;
grant execute on function public.jc_my_vip_status() to authenticated;


-- The free grant takes days as well, so "give them 7 days" is exact.
drop function if exists public.jc_grant_free_subscription(uuid, integer, uuid, uuid, text, text);

create or replace function public.jc_grant_free_subscription(
  p_user_id uuid,
  p_months integer,
  p_idempotency_key uuid,
  p_actor_user_id uuid,
  p_display_name text default null,
  p_emoji text default null,
  p_days integer default null
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_now timestamptz := pg_catalog.statement_timestamp();
  v_email text;
  v_vip public.vip_names%rowtype;
  v_start timestamptz;
  v_end timestamptz;
  v_grant_id uuid;
  v_existing public.jc_subscription_grants%rowtype;
  v_display text := nullif(pg_catalog.btrim(coalesce(p_display_name, '')), '');
  v_emoji text := nullif(pg_catalog.btrim(coalesce(p_emoji, '')), '');
  v_interval interval;
begin
  if p_actor_user_id is null or not exists (
    select 1 from public.admin_roles as ar
    where ar.user_id = p_actor_user_id and ar.role = 'owner'
  ) then
    return jsonb_build_object('ok', false, 'error', 'not_authorized');
  end if;
  if p_user_id is null then
    return jsonb_build_object('ok', false, 'error', 'account_required');
  end if;
  if p_idempotency_key is null then
    return jsonb_build_object('ok', false, 'error', 'idempotency_key_required');
  end if;
  if p_days is not null then
    if p_days < 1 or p_days > 3650 then
      return jsonb_build_object('ok', false, 'error', 'invalid_days');
    end if;
    v_interval := pg_catalog.make_interval(days => p_days);
  elsif p_months is not null and p_months between 1 and 120 then
    v_interval := pg_catalog.make_interval(months => p_months);
  else
    return jsonb_build_object('ok', false, 'error', 'invalid_duration');
  end if;

  select pg_catalog.lower(pg_catalog.btrim(u.email)) into v_email
  from auth.users as u where u.id = p_user_id;
  if v_email is null then
    return jsonb_build_object('ok', false, 'error', 'account_not_found');
  end if;

  select s.* into v_existing
  from public.jc_subscription_grants as s
  where s.source = 'admin_gift' and s.source_reference = p_idempotency_key::text;
  if found then
    return jsonb_build_object('ok', true, 'idempotent', true,
      'subscription_id', v_existing.id, 'starts_at', v_existing.starts_at, 'ends_at', v_existing.ends_at);
  end if;

  select v.* into v_vip
  from public.vip_names as v
  where pg_catalog.lower(v.email) = v_email
  for update;
  if not found then
    -- A brand-new account has no VIP row yet; create one so a free grant works
    -- the same way a paid grant does.
    insert into public.vip_names (name, email, display_name, emoji, active, expires_at)
    values (
      coalesce(v_display, pg_catalog.split_part(v_email, '@', 1)),
      v_email, v_display, v_emoji, true, null
    )
    returning * into v_vip;
  end if;

  if v_vip.expires_at is not null and v_vip.expires_at > v_now then
    v_start := v_vip.expires_at;
  else
    v_start := v_now;
  end if;
  v_end := v_start + v_interval;

  insert into public.jc_subscription_grants (
    user_id, plan_code, source, source_reference, list_price_egp,
    payment_status, points_awarded, starts_at, ends_at, created_by,
    prior_vip_active, prior_vip_expires_at
  ) values (
    p_user_id, 'free_month', 'admin_gift', p_idempotency_key::text, 0,
    'not_required', 0, v_start, v_end, p_actor_user_id,
    v_vip.active, v_vip.expires_at
  ) returning id into v_grant_id;

  update public.vip_names
    set active = true, expires_at = v_end,
        display_name = coalesce(v_display, display_name),
        emoji = coalesce(v_emoji, emoji)
  where id = v_vip.id;

  return jsonb_build_object('ok', true, 'idempotent', false,
    'subscription_id', v_grant_id, 'points_awarded', 0, 'starts_at', v_start, 'ends_at', v_end);
end;
$function$;

-- The free-grant path records source 'admin_gift'; the table's original source
-- check never allowed it, so widen it or every free grant fails on insert.
alter table public.jc_subscription_grants drop constraint if exists jc_subscription_grants_source_check;
alter table public.jc_subscription_grants add constraint jc_subscription_grants_source_check
  check (source in ('admin', 'admin_gift', 'vodafone_cash', 'points_redemption'));

revoke all on function public.jc_grant_free_subscription(uuid, integer, uuid, uuid, text, text, integer) from public, anon, authenticated;
grant execute on function public.jc_grant_free_subscription(uuid, integer, uuid, uuid, text, text, integer) to service_role;
grant execute on function public.jc_grant_subscription(uuid, text, text, text, uuid, text, text, integer) to service_role;

commit;
