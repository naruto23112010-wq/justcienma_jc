-- Telegram notification for a new subscription request.
--
-- The trigger runs on insert, so a request can never land without a ping: the
-- browser is not part of this path. The Edge Function jc-notify owns the bot
-- token and the chat id (Supabase secrets) and fails quietly when they are
-- missing; the trigger itself never blocks or fails the insert.

create extension if not exists pg_net with schema extensions;

create or replace function public.jc_notify_subscription_request()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, extensions
as $function$
declare
  v_email text;
  v_name text;
  v_payload jsonb;
begin
  begin
    select pg_catalog.lower(pg_catalog.btrim(u.email)),
           coalesce(
             nullif(pg_catalog.btrim(u.raw_user_meta_data ->> 'full_name'), ''),
             nullif(pg_catalog.btrim(u.raw_user_meta_data ->> 'name'), ''),
             pg_catalog.split_part(pg_catalog.lower(pg_catalog.btrim(u.email)), '@', 1)
           )
      into v_email, v_name
    from auth.users as u
    where u.id = new.user_id;

    v_payload := jsonb_build_object(
      'record', jsonb_build_object(
        'id', new.id,
        'plan', new.plan,
        'amount_egp', new.amount_egp,
        'sender_number', new.sender_number,
        'reference', new.reference,
        'status', new.status,
        'requested_at', new.requested_at,
        'account_email', v_email,
        'account_name', v_name
      )
    );

    perform net.http_post(
      url := 'https://mgdsdwtqidkfpugjigrg.supabase.co/functions/v1/jc-notify',
      body := v_payload,
      headers := jsonb_build_object('Content-Type', 'application/json'),
      timeout_milliseconds := 8000
    );
  exception when others then
    -- A notification problem must never cost us the request.
    raise warning 'jc_notify_subscription_request failed: %', sqlerrm;
  end;
  return new;
end;
$function$;

drop trigger if exists jc_notify_subscription_request on public.subscription_requests;
create trigger jc_notify_subscription_request
after insert on public.subscription_requests
for each row execute function public.jc_notify_subscription_request();

revoke all on function public.jc_notify_subscription_request() from public, anon, authenticated;
