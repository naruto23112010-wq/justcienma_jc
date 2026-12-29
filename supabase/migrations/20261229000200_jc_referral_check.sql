-- Referral code typed by hand ("عندك كود دعوة؟").
--
-- The invite field appears on the signup form and on the subscription page. Both
-- have to answer "is this code real?" before anything is saved: at signup there is
-- no account yet, so jc_referral_claim() cannot be called, and on the payment page
-- the answer has to come back before the transfer is recorded.
--
-- This function only looks: it never writes a referral. The referral itself is
-- still recorded by jc_referral_claim(), with the same guards as a ?ref= link
-- (self-referral, one row per account, one account per email, 30-day account age).
--
-- Additive and idempotent.

begin;

create or replace function public.jc_referral_check(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_uid uuid := auth.uid();
  v_code text := upper(btrim(coalesce(p_code, '')));
  v_email text;
  v_created timestamptz;
  v_referrer_user_id uuid;
  v_referrer_email text;
  v_existing public.jc_referrals%rowtype;
begin
  -- An account that is already recorded against an inviter is done: the typed
  -- field never replaces that, and it is not an error either.
  if v_uid is not null then
    select r.* into v_existing
    from public.jc_referrals as r where r.referred_user_id = v_uid;
    if found then
      return jsonb_build_object('ok', true, 'valid', true, 'already', true, 'status', v_existing.status);
    end if;
  end if;

  if v_code = '' then
    return jsonb_build_object('ok', false, 'valid', false, 'error', 'code_required');
  end if;
  if pg_catalog.char_length(v_code) > 24 then
    return jsonb_build_object('ok', false, 'valid', false, 'error', 'invalid_code');
  end if;

  select c.user_id, pg_catalog.lower(pg_catalog.btrim(u.email))
    into v_referrer_user_id, v_referrer_email
  from public.jc_referral_codes as c
  join auth.users as u on u.id = c.user_id
  where c.code = v_code;
  if v_referrer_user_id is null then
    return jsonb_build_object('ok', false, 'valid', false, 'error', 'invalid_code');
  end if;

  -- Signed in: the same refusals the claim itself would give, answered early so the
  -- page can say why instead of dropping the code silently.
  if v_uid is not null then
    select pg_catalog.lower(pg_catalog.btrim(u.email)), u.created_at
      into v_email, v_created
    from auth.users as u where u.id = v_uid;
    if v_referrer_user_id = v_uid or (v_email is not null and v_email = v_referrer_email) then
      return jsonb_build_object('ok', false, 'valid', false, 'error', 'self_referral');
    end if;
    if v_created < pg_catalog.statement_timestamp() - interval '30 days' then
      return jsonb_build_object('ok', false, 'valid', false, 'error', 'account_too_old');
    end if;
  end if;

  return jsonb_build_object('ok', true, 'valid', true, 'already', false);
end;
$function$;

revoke all on function public.jc_referral_check(text) from public;
grant execute on function public.jc_referral_check(text) to anon, authenticated;

commit;
