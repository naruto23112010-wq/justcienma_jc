-- The 10-month plan now awards 50 points instead of 70.
--
-- The ladder itself lives in public.jc_grant_subscription (see
-- supabase/vip_duration.sql); its m10 branch now reads v_points := 50.
-- This migration only widens the table check so a 50-point m10 grant is
-- accepted while every 70-point grant already issued stays valid and is never
-- rewritten.

alter table public.jc_subscription_grants
  drop constraint if exists jc_subscription_grants_plan_values_check;

alter table public.jc_subscription_grants
  add constraint jc_subscription_grants_plan_values_check check (
    (plan_code = 'monthly' and list_price_egp = 20 and points_awarded = 10)
    or (plan_code = 'q3' and list_price_egp = 50 and points_awarded = 25)
    or (plan_code = 'h6' and list_price_egp = 90 and points_awarded = 45)
    or (plan_code = 'm10' and list_price_egp = 140 and points_awarded in (50, 70))
    or (plan_code = 'annual' and list_price_egp = 240 and points_awarded = 50)
    or (plan_code = 'free_month' and list_price_egp = 0 and points_awarded = 0)
  );
