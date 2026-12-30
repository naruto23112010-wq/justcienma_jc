-- Weekly cinema quiz ("مسابقة الأفلام").
--
-- One question a day, the same question for everybody, answered once per
-- account. A correct answer credits the points wallet the store already spends
-- from (jc_points_ledger), and the top three of each finished week get the
-- weekly award. The week runs Saturday 00:00 to Friday 23:59, Cairo time.
--
-- Every number is the owner's: the points for a correct answer and the three
-- weekly awards live in jc_quiz_settings and are edited from the admin panel
-- (jc_quiz_admin_update), never in the page.
--
-- The question bank (jc_quiz_questions) and the answers are never readable by a
-- browser: both tables have their privileges revoked, and the pages go through
-- the functions below. That is what keeps the correct answer off the client.
--
-- Settlement has no cron to lean on (pg_cron is not installed here), so a
-- finished week is paid the first time any page load asks for the quiz
-- (jc_quiz_settle_due, called from jc_quiz_today) and from the admin panel. The
-- unique indexes make a second run a no-op.
--
-- Additive and idempotent: the only existing object touched is the points
-- ledger's two check constraints, widened with two new entry types. No existing
-- row is rewritten.

begin;

-- 1. Settings ---------------------------------------------------------------
create table if not exists public.jc_quiz_settings (
  id smallint primary key default 1 check (id = 1),
  points_correct integer not null default 1 check (points_correct between 0 and 100),
  award_1 integer not null default 5 check (award_1 between 0 and 1000),
  award_2 integer not null default 3 check (award_2 between 0 and 1000),
  award_3 integer not null default 2 check (award_3 between 0 and 1000),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

insert into public.jc_quiz_settings (id) values (1) on conflict (id) do nothing;

alter table public.jc_quiz_settings enable row level security;
revoke all on table public.jc_quiz_settings from public, anon, authenticated;
grant all on table public.jc_quiz_settings to service_role;

-- 2. Question bank ----------------------------------------------------------
create table if not exists public.jc_quiz_questions (
  id uuid primary key default gen_random_uuid(),
  play_date date not null unique,
  kind text not null check (kind in ('poster', 'overview', 'year')),
  prompt text not null check (pg_catalog.char_length(pg_catalog.btrim(prompt)) between 3 and 600),
  poster_path text,
  options jsonb not null check (
    pg_catalog.jsonb_typeof(options) = 'array'
    and pg_catalog.jsonb_array_length(options) = 4
  ),
  correct_index smallint not null check (correct_index between 0 and 3),
  tmdb_id integer,
  media_type text check (media_type in ('movie', 'tv')),
  created_at timestamptz not null default now()
);

create index if not exists jc_quiz_questions_date_idx on public.jc_quiz_questions (play_date);

alter table public.jc_quiz_questions enable row level security;
revoke all on table public.jc_quiz_questions from public, anon, authenticated;
grant all on table public.jc_quiz_questions to service_role;

-- 3. Answers ---------------------------------------------------------------
create table if not exists public.jc_quiz_answers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.jc_quiz_questions(id) on delete cascade,
  play_date date not null,
  week_start date not null,
  choice smallint not null check (choice between 0 and 3),
  correct boolean not null,
  points integer not null default 0 check (points >= 0),
  created_at timestamptz not null default now(),
  unique (user_id, question_id)
);

create index if not exists jc_quiz_answers_week_idx
  on public.jc_quiz_answers (week_start, user_id);
create index if not exists jc_quiz_answers_user_created_idx
  on public.jc_quiz_answers (user_id, created_at desc);

alter table public.jc_quiz_answers enable row level security;
revoke all on table public.jc_quiz_answers from public, anon, authenticated;
grant all on table public.jc_quiz_answers to service_role;

-- 4. Weekly awards ---------------------------------------------------------
create table if not exists public.jc_quiz_week_awards (
  id uuid primary key default gen_random_uuid(),
  week_start date not null,
  rank smallint not null check (rank between 1 and 3),
  user_id uuid not null references auth.users(id) on delete cascade,
  points integer not null check (points > 0),
  ledger_id uuid references public.jc_points_ledger(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (week_start, rank)
);

create unique index if not exists jc_quiz_week_awards_user_uidx
  on public.jc_quiz_week_awards (week_start, user_id);

alter table public.jc_quiz_week_awards enable row level security;
revoke all on table public.jc_quiz_week_awards from public, anon, authenticated;
grant all on table public.jc_quiz_week_awards to service_role;

-- 5. Two new kinds of points entry ----------------------------------------
alter table public.jc_points_ledger drop constraint if exists jc_points_ledger_entry_type_check;
alter table public.jc_points_ledger add constraint jc_points_ledger_entry_type_check
  check (entry_type = any (array[
    'subscription_award', 'redemption', 'reversal', 'adjustment',
    'gift_sent', 'gift_received', 'quiz_award', 'quiz_week_award'
  ]));

alter table public.jc_points_ledger drop constraint if exists jc_points_ledger_shape_check;
alter table public.jc_points_ledger add constraint jc_points_ledger_shape_check check (
     (entry_type = 'subscription_award' and points_delta > 0 and subscription_grant_id is not null and redemption_id is null and related_entry_id is null)
  or (entry_type = 'redemption'         and points_delta < 0 and redemption_id is not null and related_entry_id is null)
  or (entry_type = 'reversal'           and related_entry_id is not null and subscription_grant_id is null and redemption_id is null)
  or (entry_type = 'adjustment'         and related_entry_id is null)
  or (entry_type = 'gift_sent'          and points_delta < 0 and related_entry_id is null and subscription_grant_id is null and redemption_id is null)
  or (entry_type = 'gift_received'      and points_delta > 0 and related_entry_id is not null and subscription_grant_id is null and redemption_id is null)
  or (entry_type = 'quiz_award'         and points_delta > 0 and related_entry_id is null and subscription_grant_id is null and redemption_id is null)
  or (entry_type = 'quiz_week_award'    and points_delta > 0 and related_entry_id is null and subscription_grant_id is null and redemption_id is null)
);

-- 6. Calendar helpers ------------------------------------------------------
-- The quiz day is the Cairo day, so the question turns over at local midnight
-- whatever the visitor's device is set to.
create or replace function public.jc_quiz_cairo_today()
returns date
language sql
stable
set search_path = pg_catalog, public
as $function$
  select (pg_catalog.now() at time zone 'Africa/Cairo')::date;
$function$;

-- Egyptian week: Saturday is day one, Friday is day seven.
create or replace function public.jc_quiz_week_start(p_date date)
returns date
language sql
immutable
as $function$
  select (p_date - ((pg_catalog.date_part('dow', p_date)::integer + 1) % 7))::date;
$function$;

-- 7. Public name for the board --------------------------------------------
-- The same name the site already shows elsewhere: the username if the account
-- claimed one, else the VIP display name. Never an email, never an account id.
create or replace function public.jc_quiz_display_name(p_user_id uuid)
returns text
language sql
stable
security definer
set search_path = pg_catalog, public
as $function$
  select coalesce(
    (select u.username from public.jc_usernames as u where u.user_id = p_user_id),
    (
      select coalesce(nullif(pg_catalog.btrim(v.display_name), ''), nullif(pg_catalog.btrim(v.name), ''))
      from public.vip_names as v
      join auth.users as au on pg_catalog.lower(au.email) = pg_catalog.lower(v.email)
      where au.id = p_user_id
        and v.active is true
        and (v.expires_at is null or v.expires_at > pg_catalog.statement_timestamp())
      limit 1
    ),
    'عضو'
  );
$function$;

revoke all on function public.jc_quiz_display_name(uuid) from public, anon, authenticated;

-- 8. Settings, readable by the page ---------------------------------------
create or replace function public.jc_quiz_settings_public()
returns jsonb
language sql
stable
security definer
set search_path = pg_catalog, public
as $function$
  select pg_catalog.jsonb_build_object(
    'points_correct', s.points_correct,
    'award_1', s.award_1,
    'award_2', s.award_2,
    'award_3', s.award_3
  )
  from public.jc_quiz_settings as s
  where s.id = 1;
$function$;

revoke all on function public.jc_quiz_settings_public() from public, anon, authenticated;
grant execute on function public.jc_quiz_settings_public() to anon, authenticated;

-- 9. The board -------------------------------------------------------------
create or replace function public.jc_quiz_leaderboard(p_week date default null, p_limit integer default 20)
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_user uuid := auth.uid();
  v_limit integer := least(greatest(coalesce(p_limit, 20), 1), 50);
  v_week date := coalesce(p_week, public.jc_quiz_week_start(public.jc_quiz_cairo_today()));
  v_out jsonb;
begin
  with ranked as (
    select
      a.user_id,
      pg_catalog.sum(a.points)::integer as points,
      (pg_catalog.count(*) filter (where a.correct))::integer as correct,
      pg_catalog.min(a.created_at) as first_at
    from public.jc_quiz_answers as a
    where a.week_start = v_week
    group by a.user_id
    having pg_catalog.sum(a.points) > 0
  ), ordered as (
    select
      r.user_id, r.points, r.correct,
      pg_catalog.row_number() over (order by r.points desc, r.correct desc, r.first_at asc) as position
    from ranked as r
  )
  select coalesce(
    pg_catalog.jsonb_agg(
      pg_catalog.jsonb_build_object(
        'rank', o.position,
        'name', public.jc_quiz_display_name(o.user_id),
        'points', o.points,
        'correct', o.correct,
        'is_me', (v_user is not null and o.user_id = v_user)
      ) order by o.position
    ),
    '[]'::jsonb
  )
  into v_out
  from ordered as o
  where o.position <= v_limit;

  return v_out;
end;
$function$;

revoke all on function public.jc_quiz_leaderboard(date, integer) from public, anon, authenticated;
grant execute on function public.jc_quiz_leaderboard(date, integer) to anon, authenticated;

-- 10. Today's question and where the caller stands -------------------------
create or replace function public.jc_quiz_today()
returns jsonb
language plpgsql
volatile
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_user uuid := auth.uid();
  v_today date := public.jc_quiz_cairo_today();
  v_week date := public.jc_quiz_week_start(public.jc_quiz_cairo_today());
  v_q public.jc_quiz_questions%rowtype;
  v_settings public.jc_quiz_settings%rowtype;
  v_answer public.jc_quiz_answers%rowtype;
  v_answered boolean := false;
  v_my_rank integer;
  v_my_points integer := 0;
  v_players integer := 0;
begin
  -- Pay any finished week that is still unpaid before answering questions.
  perform public.jc_quiz_settle_due();

  select * into v_settings from public.jc_quiz_settings where id = 1;
  select * into v_q from public.jc_quiz_questions where play_date = v_today;

  if v_q.id is not null and v_user is not null then
    select * into v_answer
    from public.jc_quiz_answers
    where user_id = v_user and question_id = v_q.id;
    v_answered := found;
  end if;

  select pg_catalog.count(distinct a.user_id)::integer
    into v_players
  from public.jc_quiz_answers as a
  where a.week_start = v_week;

  if v_user is not null then
    with ranked as (
      select
        a.user_id,
        pg_catalog.sum(a.points)::integer as points,
        (pg_catalog.count(*) filter (where a.correct))::integer as correct,
        pg_catalog.min(a.created_at) as first_at
      from public.jc_quiz_answers as a
      where a.week_start = v_week
      group by a.user_id
      having pg_catalog.sum(a.points) > 0
    ), ordered as (
      select
        r.user_id, r.points,
        pg_catalog.row_number() over (order by r.points desc, r.correct desc, r.first_at asc) as position
      from ranked as r
    )
    select o.position, o.points into v_my_rank, v_my_points
    from ordered as o
    where o.user_id = v_user;
  end if;

  return pg_catalog.jsonb_build_object(
    'ok', true,
    'today', v_today,
    'week_start', v_week,
    'week_end', v_week + 6,
    'next_question_at', ((v_today + 1)::timestamp at time zone 'Africa/Cairo'),
    'settings', pg_catalog.jsonb_build_object(
      'points_correct', v_settings.points_correct,
      'award_1', v_settings.award_1,
      'award_2', v_settings.award_2,
      'award_3', v_settings.award_3
    ),
    'question', case when v_q.id is null then null else pg_catalog.jsonb_build_object(
      'id', v_q.id,
      'kind', v_q.kind,
      'prompt', v_q.prompt,
      'poster', v_q.poster_path,
      'options', v_q.options,
      'play_date', v_q.play_date
    ) end,
    'answered', v_answered,
    'my_choice', case when v_answered then v_answer.choice end,
    'my_correct', case when v_answered then v_answer.correct end,
    'my_points', case when v_answered then v_answer.points else 0 end,
    'correct_index', case when v_answered then v_q.correct_index end,
    'my_rank', v_my_rank,
    'my_week_points', coalesce(v_my_points, 0),
    'players', v_players,
    'leaderboard', public.jc_quiz_leaderboard(v_week, 10)
  );
end;
$function$;

revoke all on function public.jc_quiz_today() from public, anon, authenticated;
grant execute on function public.jc_quiz_today() to anon, authenticated;

-- 11. Answer ---------------------------------------------------------------
create or replace function public.jc_quiz_answer(p_choice integer)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_user uuid := auth.uid();
  v_today date := public.jc_quiz_cairo_today();
  v_q public.jc_quiz_questions%rowtype;
  v_settings public.jc_quiz_settings%rowtype;
  v_existing public.jc_quiz_answers%rowtype;
  v_correct boolean;
  v_points integer := 0;
  v_balance integer;
begin
  if v_user is null then
    return pg_catalog.jsonb_build_object('ok', false, 'error', 'sign_in_required');
  end if;
  if p_choice is null or p_choice < 0 or p_choice > 3 then
    return pg_catalog.jsonb_build_object('ok', false, 'error', 'invalid_choice');
  end if;

  select * into v_q from public.jc_quiz_questions where play_date = v_today;
  if v_q.id is null then
    return pg_catalog.jsonb_build_object('ok', false, 'error', 'no_question_today');
  end if;

  select * into v_settings from public.jc_quiz_settings where id = 1;

  select * into v_existing
  from public.jc_quiz_answers
  where user_id = v_user and question_id = v_q.id;
  if found then
    return pg_catalog.jsonb_build_object(
      'ok', true, 'already', true,
      'correct', v_existing.correct,
      'points', v_existing.points,
      'choice', v_existing.choice,
      'correct_index', v_q.correct_index
    );
  end if;

  v_correct := (p_choice = v_q.correct_index);
  if v_correct then
    v_points := v_settings.points_correct;
  end if;

  begin
    insert into public.jc_quiz_answers (user_id, question_id, play_date, week_start, choice, correct, points)
    values (v_user, v_q.id, v_q.play_date, public.jc_quiz_week_start(v_q.play_date), p_choice::smallint, v_correct, v_points);
  exception when unique_violation then
    -- Two taps in flight at once: the first one stands.
    select * into v_existing
    from public.jc_quiz_answers
    where user_id = v_user and question_id = v_q.id;
    return pg_catalog.jsonb_build_object(
      'ok', true, 'already', true,
      'correct', v_existing.correct,
      'points', v_existing.points,
      'choice', v_existing.choice,
      'correct_index', v_q.correct_index
    );
  end;

  if v_points > 0 then
    insert into public.jc_points_ledger (user_id, entry_type, points_delta, source_reference, reason, details)
    values (
      v_user, 'quiz_award', v_points,
      'quiz:' || v_q.id::text,
      'إجابة صحيحة في مسابقة الأفلام',
      pg_catalog.jsonb_build_object('play_date', v_q.play_date, 'kind', v_q.kind)
    )
    on conflict (user_id, source_reference) do nothing;
  end if;

  select coalesce(pg_catalog.sum(l.points_delta), 0)::integer into v_balance
  from public.jc_points_ledger as l
  where l.user_id = v_user;

  return pg_catalog.jsonb_build_object(
    'ok', true, 'already', false,
    'correct', v_correct,
    'points', v_points,
    'choice', p_choice,
    'correct_index', v_q.correct_index,
    'balance', v_balance
  );
end;
$function$;

revoke all on function public.jc_quiz_answer(integer) from public, anon, authenticated;
grant execute on function public.jc_quiz_answer(integer) to authenticated;

-- 12. Paying a finished week ----------------------------------------------
create or replace function public.jc_quiz_settle(p_week date)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_this_week date := public.jc_quiz_week_start(public.jc_quiz_cairo_today());
  v_settings public.jc_quiz_settings%rowtype;
  v_row record;
  v_rank smallint := 0;
  v_award integer;
  v_ledger uuid;
  v_awarded jsonb := '[]'::jsonb;
begin
  if p_week is null then
    return pg_catalog.jsonb_build_object('ok', false, 'error', 'invalid_week');
  end if;
  if p_week >= v_this_week then
    return pg_catalog.jsonb_build_object('ok', false, 'error', 'week_not_finished', 'week_start', p_week);
  end if;

  select * into v_settings from public.jc_quiz_settings where id = 1;

  for v_row in
    select
      a.user_id,
      pg_catalog.sum(a.points)::integer as points,
      (pg_catalog.count(*) filter (where a.correct))::integer as correct,
      pg_catalog.min(a.created_at) as first_at
    from public.jc_quiz_answers as a
    where a.week_start = p_week
    group by a.user_id
    having pg_catalog.sum(a.points) > 0
    order by points desc, correct desc, first_at asc
    limit 3
  loop
    v_rank := v_rank + 1;
    v_award := case v_rank
      when 1 then v_settings.award_1
      when 2 then v_settings.award_2
      else v_settings.award_3
    end;

    if v_award is not null and v_award > 0 then
      v_ledger := null;
      insert into public.jc_points_ledger (user_id, entry_type, points_delta, source_reference, reason, details)
      values (
        v_row.user_id, 'quiz_week_award', v_award,
        'quizweek:' || p_week::text || ':r' || v_rank::text,
        'جايزة مسابقة الأفلام الأسبوعية',
        pg_catalog.jsonb_build_object('week_start', p_week, 'rank', v_rank, 'week_points', v_row.points)
      )
      on conflict (user_id, source_reference) do nothing
      returning id into v_ledger;

      if v_ledger is not null then
        insert into public.jc_quiz_week_awards (week_start, rank, user_id, points, ledger_id)
        values (p_week, v_rank, v_row.user_id, v_award, v_ledger)
        on conflict do nothing;
        v_awarded := v_awarded || pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object(
          'rank', v_rank,
          'name', public.jc_quiz_display_name(v_row.user_id),
          'points', v_award,
          'week_points', v_row.points
        ));
      end if;
    end if;
  end loop;

  return pg_catalog.jsonb_build_object('ok', true, 'week_start', p_week, 'awarded', v_awarded);
end;
$function$;

revoke all on function public.jc_quiz_settle(date) from public, anon, authenticated;

-- Every finished week that still owes an award, oldest first.
create or replace function public.jc_quiz_settle_due()
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_this_week date := public.jc_quiz_week_start(public.jc_quiz_cairo_today());
  v_week date;
  v_results jsonb := '[]'::jsonb;
begin
  for v_week in
    select distinct a.week_start
    from public.jc_quiz_answers as a
    where a.week_start < v_this_week
      and a.points > 0
      and not exists (
        select 1 from public.jc_quiz_week_awards as w where w.week_start = a.week_start
      )
    order by a.week_start
    limit 12
  loop
    v_results := v_results || pg_catalog.jsonb_build_array(public.jc_quiz_settle(v_week));
  end loop;

  return pg_catalog.jsonb_build_object('ok', true, 'settled', v_results);
end;
$function$;

revoke all on function public.jc_quiz_settle_due() from public, anon, authenticated;

-- 13. Admin panel ---------------------------------------------------------
create or replace function public.jc_quiz_admin_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_user uuid := auth.uid();
  v_today date := public.jc_quiz_cairo_today();
  v_week date := public.jc_quiz_week_start(public.jc_quiz_cairo_today());
  v_settings public.jc_quiz_settings%rowtype;
  v_weeks jsonb;
  v_question_last date;
  v_question_next date;
  v_questions_ahead integer;
begin
  if v_user is null or not exists (
    select 1 from public.admin_roles as ar where ar.user_id = v_user and ar.role = 'owner'
  ) then
    return pg_catalog.jsonb_build_object('ok', false, 'error', 'not_authorized');
  end if;

  select * into v_settings from public.jc_quiz_settings where id = 1;

  select coalesce(
    pg_catalog.jsonb_agg(
      pg_catalog.jsonb_build_object(
        'week_start', w.week_start,
        'rank', w.rank,
        'name', public.jc_quiz_display_name(w.user_id),
        'points', w.points
      ) order by w.week_start desc, w.rank
    ),
    '[]'::jsonb
  )
  into v_weeks
  from public.jc_quiz_week_awards as w
  where w.week_start >= v_week - 28;

  select pg_catalog.max(q.play_date) into v_question_last from public.jc_quiz_questions as q;
  select pg_catalog.min(d.day) into v_question_next
  from pg_catalog.generate_series(v_today, v_today + 60, interval '1 day') as d(day)
  where not exists (
    select 1 from public.jc_quiz_questions as q where q.play_date = d.day::date
  );
  select pg_catalog.count(*)::integer into v_questions_ahead
  from public.jc_quiz_questions as q where q.play_date >= v_today;

  return pg_catalog.jsonb_build_object(
    'ok', true,
    'settings', pg_catalog.jsonb_build_object(
      'points_correct', v_settings.points_correct,
      'award_1', v_settings.award_1,
      'award_2', v_settings.award_2,
      'award_3', v_settings.award_3,
      'updated_at', v_settings.updated_at
    ),
    'today', v_today,
    'week_start', v_week,
    'week_end', v_week + 6,
    'players_this_week', (
      select pg_catalog.count(distinct a.user_id)::integer
      from public.jc_quiz_answers as a where a.week_start = v_week
    ),
    'answers_this_week', (
      select pg_catalog.count(*)::integer
      from public.jc_quiz_answers as a where a.week_start = v_week
    ),
    'leaderboard', public.jc_quiz_leaderboard(v_week, 10),
    'recent_awards', v_weeks,
    'question_last_date', v_question_last,
    'question_next_missing', v_question_next,
    'questions_ahead', v_questions_ahead
  );
end;
$function$;

revoke all on function public.jc_quiz_admin_overview() from public, anon, authenticated;
grant execute on function public.jc_quiz_admin_overview() to authenticated;

create or replace function public.jc_quiz_admin_update(
  p_points_correct integer,
  p_award_1 integer,
  p_award_2 integer,
  p_award_3 integer
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_user uuid := auth.uid();
  v_before public.jc_quiz_settings%rowtype;
begin
  if v_user is null then
    return pg_catalog.jsonb_build_object('ok', false, 'error', 'sign_in_required');
  end if;
  if not exists (
    select 1 from public.admin_roles as ar where ar.user_id = v_user and ar.role = 'owner'
  ) then
    return pg_catalog.jsonb_build_object('ok', false, 'error', 'not_authorized');
  end if;

  if p_points_correct is null or p_points_correct < 0 or p_points_correct > 100
     or p_award_1 is null or p_award_1 < 0 or p_award_1 > 1000
     or p_award_2 is null or p_award_2 < 0 or p_award_2 > 1000
     or p_award_3 is null or p_award_3 < 0 or p_award_3 > 1000 then
    return pg_catalog.jsonb_build_object('ok', false, 'error', 'invalid_value',
      'limits', pg_catalog.jsonb_build_object('points_correct', 100, 'award', 1000));
  end if;

  select * into v_before from public.jc_quiz_settings where id = 1;

  update public.jc_quiz_settings
  set points_correct = p_points_correct,
      award_1 = p_award_1,
      award_2 = p_award_2,
      award_3 = p_award_3,
      updated_at = pg_catalog.statement_timestamp(),
      updated_by = v_user
  where id = 1;

  insert into public.jc_admin_audit_log (actor_user_id, action, details)
  values (
    v_user,
    'quiz_settings_update',
    pg_catalog.jsonb_build_object(
      'before', pg_catalog.jsonb_build_object(
        'points_correct', v_before.points_correct,
        'award_1', v_before.award_1,
        'award_2', v_before.award_2,
        'award_3', v_before.award_3
      ),
      'after', pg_catalog.jsonb_build_object(
        'points_correct', p_points_correct,
        'award_1', p_award_1,
        'award_2', p_award_2,
        'award_3', p_award_3
      )
    )
  );

  return pg_catalog.jsonb_build_object(
    'ok', true,
    'settings', pg_catalog.jsonb_build_object(
      'points_correct', p_points_correct,
      'award_1', p_award_1,
      'award_2', p_award_2,
      'award_3', p_award_3
    )
  );
end;
$function$;

revoke all on function public.jc_quiz_admin_update(integer, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.jc_quiz_admin_update(integer, integer, integer, integer) to authenticated;

-- Settle on demand from the admin panel, and show what it did.
create or replace function public.jc_quiz_admin_settle()
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null or not exists (
    select 1 from public.admin_roles as ar where ar.user_id = v_user and ar.role = 'owner'
  ) then
    return pg_catalog.jsonb_build_object('ok', false, 'error', 'not_authorized');
  end if;
  return public.jc_quiz_settle_due();
end;
$function$;

revoke all on function public.jc_quiz_admin_settle() from public, anon, authenticated;
grant execute on function public.jc_quiz_admin_settle() to authenticated;

commit;
