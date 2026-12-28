-- Owner tools the points handoff did not cover: a free points gift, and a free
-- subscription grant with no payment and no points.
--
-- Additive and idempotent. Run after points_system_prepare.sql.
-- Nothing here touches existing rows; the only change to an existing object is
-- widening the grants check so an owner gift is its own source instead of
-- pretending to be a points redemption.

begin;

alter table public.jc_subscription_grants
  drop constraint if exists jc_subscription_grants_source_payment_check;
alter table public.jc_subscription_grants
  add constraint jc_subscription_grants_source_payment_check check (
    (source = 'admin' and payment_status = 'manual_grant' and plan_code in ('monthly', 'annual'))
    or (source = 'admin_gift' and payment_status = 'not_required' and plan_code = 'free_month')
    or (source = 'vodafone_cash' and payment_status = 'paid' and plan_code in ('monthly', 'annual'))
    or (source = 'points_redemption' and payment_status = 'not_required' and plan_code = 'free_month')
  );

alter table public.jc_subscription_grants
  drop constraint if exists jc_subscription_grants_admin_actor_check;
alter table public.jc_subscription_grants
  add constraint jc_subscription_grants_admin_actor_check check (
    source not in ('admin', 'admin_gift') or created_by is not null
  );

-- A gift is an adjustment entry with a reason. It shows up in the account's own
-- history as a gift, and the existing reverse-points-entry path can undo it.
create or replace function public.jc_add_points_adjustment(
  p_user_id uuid,
  p_points integer,
  p_reason text,
  p_idempotency_key uuid,
  p_actor_user_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_reason text := pg_catalog.btrim(coalesce(p_reason, ''));
  v_reference text;
  v_entry_id uuid;
  v_balance integer;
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
  if p_points is null or p_points = 0 or pg_catalog.abs(p_points) > 10000 then
    return jsonb_build_object('ok', false, 'error', 'invalid_points');
  end if;
  if pg_catalog.char_length(v_reason) < 3 or pg_catalog.char_length(v_reason) > 300 then
    return jsonb_build_object('ok', false, 'error', 'reason_required');
  end if;
  if not exists (select 1 from auth.users as u where u.id = p_user_id) then
    return jsonb_build_object('ok', false, 'error', 'account_not_found');
  end if;

  v_reference := 'adjustment:' || p_idempotency_key::text;

  insert into public.jc_points_ledger (
    user_id, entry_type, points_delta, source_reference, reason, details
  ) values (
    p_user_id, 'adjustment', p_points, v_reference, v_reason,
    jsonb_build_object('granted_by', p_actor_user_id, 'kind', 'gift')
  )
  on conflict (user_id, source_reference) do nothing
  returning id into v_entry_id;

  select pg_catalog.coalesce(pg_catalog.sum(l.points_delta), 0)::integer
    into v_balance
  from public.jc_points_ledger as l
  where l.user_id = p_user_id;

  return jsonb_build_object(
    'ok', true,
    'idempotent', v_entry_id is null,
    'entry_id', v_entry_id,
    'points_delta', p_points,
    'balance', v_balance
  );
end;
$function$;

revoke all on function public.jc_add_points_adjustment(uuid, integer, text, uuid, uuid) from public, anon, authenticated;
grant execute on function public.jc_add_points_adjustment(uuid, integer, text, uuid, uuid) to service_role;

-- A free subscription: no money, no points, and it extends whatever the account
-- already has instead of replacing it.
create or replace function public.jc_grant_free_subscription(
  p_user_id uuid,
  p_months integer,
  p_idempotency_key uuid,
  p_actor_user_id uuid,
  p_display_name text default null,
  p_emoji text default null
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
  if p_months is null or p_months < 1 or p_months > 24 then
    return jsonb_build_object('ok', false, 'error', 'invalid_months');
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
    return jsonb_build_object(
      'ok', true, 'idempotent', true,
      'subscription_id', v_existing.id,
      'starts_at', v_existing.starts_at,
      'ends_at', v_existing.ends_at
    );
  end if;

  select v.* into v_vip
  from public.vip_names as v
  where pg_catalog.lower(v.email) = v_email
  for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'vip_record_not_found');
  end if;

  if v_vip.expires_at is not null and v_vip.expires_at > v_now then
    v_start := v_vip.expires_at;
  else
    v_start := v_now;
  end if;
  v_end := v_start + (p_months::text || ' months')::interval;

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
    set active = true,
        expires_at = v_end,
        display_name = coalesce(v_display, display_name),
        emoji = coalesce(v_emoji, emoji)
  where id = v_vip.id;

  return jsonb_build_object(
    'ok', true,
    'idempotent', false,
    'subscription_id', v_grant_id,
    'points_awarded', 0,
    'starts_at', v_start,
    'ends_at', v_end
  );
end;
$function$;

revoke all on function public.jc_grant_free_subscription(uuid, integer, uuid, uuid, text, text) from public, anon, authenticated;
grant execute on function public.jc_grant_free_subscription(uuid, integer, uuid, uuid, text, text) to service_role;

commit;
