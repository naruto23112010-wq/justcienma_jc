-- JustCinema cosmetic store: server-verified point purchases.
-- Run once in the Supabase SQL editor after reviewing this PR.
begin;

create table if not exists public.jc_store_owned_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_type text not null check (item_type in ('theme','frame')),
  item_id text not null check (item_id ~ '^[a-z0-9_-]{1,40}$'),
  created_at timestamptz not null default now(),
  unique (user_id, item_type, item_id)
);

create index if not exists jc_store_owned_items_user_idx
  on public.jc_store_owned_items(user_id, item_type);

alter table public.jc_store_owned_items enable row level security;
revoke all on table public.jc_store_owned_items from public, anon, authenticated, service_role;
grant select on table public.jc_store_owned_items to authenticated;

drop policy if exists "Users read own store items" on public.jc_store_owned_items;
create policy "Users read own store items"
  on public.jc_store_owned_items for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.jc_store_purchase(
  p_item_type text,
  p_item_id text,
  p_idempotency_key uuid
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_user uuid := auth.uid();
  v_type text := pg_catalog.lower(pg_catalog.btrim(coalesce(p_item_type, '')));
  v_id text := pg_catalog.lower(pg_catalog.btrim(coalesce(p_item_id, '')));
  v_cost integer := 0;
  v_balance integer := 0;
begin
  if v_user is null then
    return jsonb_build_object('ok', false, 'error', 'sign_in_required');
  end if;
  if p_idempotency_key is null or v_id !~ '^[a-z0-9_-]{1,40}$' then
    return jsonb_build_object('ok', false, 'error', 'invalid_request');
  end if;

  if v_type = 'theme' then
    -- Active VIP members already have every standard palette included.
    if exists (
      select 1 from auth.users u
      join public.vip_names v on pg_catalog.lower(v.email) = pg_catalog.lower(u.email)
      where u.id = v_user and v.active is true
        and (v.expires_at is null or v.expires_at > pg_catalog.statement_timestamp())
    ) then
      return jsonb_build_object('ok', true, 'included_vip', true, 'balance', 0);
    end if;
    v_cost := case v_id
      when 'ocean' then 50
      when 'crimson' then 50
      when 'violet' then 70
      when 'emerald' then 70
      when 'amber' then 70
      else 0 end;
  elsif v_type = 'frame' then
    v_cost := case v_id
      when 'snow' then 20
      when 'flowers' then 30
      when 'rainbow' then 40
      when 'galaxy' then 60
      when 'ringglow' then 20
      when 'retro' then 20
      when 'suits' then 30
      when 'cloud' then 20
      when 'ice' then 25
      when 'smoke' then 35
      when 'glitter' then 30
      else 0 end;
  else
    return jsonb_build_object('ok', false, 'error', 'invalid_item');
  end if;

  if v_cost <= 0 then
    return jsonb_build_object('ok', false, 'error', 'invalid_item');
  end if;

  -- Serialize purchases per account so two simultaneous taps cannot overspend.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text, 0));

  if exists (
    select 1 from public.jc_store_owned_items
    where user_id = v_user and item_type = v_type and item_id = v_id
  ) then
    select coalesce(sum(points_delta), 0)::integer into v_balance
    from public.jc_points_ledger where user_id = v_user;
    return jsonb_build_object('ok', true, 'already_owned', true, 'balance', v_balance);
  end if;

  select coalesce(sum(points_delta), 0)::integer into v_balance
  from public.jc_points_ledger where user_id = v_user;

  if v_balance < v_cost then
    return jsonb_build_object('ok', false, 'error', 'insufficient_points', 'balance', v_balance, 'cost', v_cost);
  end if;

  insert into public.jc_store_owned_items(user_id, item_type, item_id)
  values (v_user, v_type, v_id);

  insert into public.jc_points_ledger(
    user_id, entry_type, points_delta, source_reference, reason, details
  ) values (
    v_user, 'adjustment', -v_cost,
    'store:' || p_idempotency_key::text,
    'store_purchase',
    jsonb_build_object('item_type', v_type, 'item_id', v_id, 'points_cost', v_cost)
  );

  v_balance := v_balance - v_cost;
  return jsonb_build_object('ok', true, 'balance', v_balance, 'cost', v_cost);
end;
$function$;

revoke all on function public.jc_store_purchase(text, text, uuid) from public, anon, authenticated, service_role;
grant execute on function public.jc_store_purchase(text, text, uuid) to authenticated;

commit;
