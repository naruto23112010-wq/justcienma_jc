-- Quiz: a per-member 20 second window, a five-winner daily cap, and a weekly
-- announcement that lands on Saturday.
--
-- 1. The window starts the moment the question is served to that member and is
--    stored on the server (jc_quiz_serves). The page only ever receives the
--    seconds that are left, so a device clock, a paused tab or a replayed
--    request cannot buy more time: the deadline is checked against the server's
--    own timestamp at the moment the answer arrives.
-- 2. The first N correct answers close the question for the rest of the Cairo
--    day (N is the owner's number, 5 by default). The check and the insert run
--    under a per-question lock, so two members answering at the same instant
--    cannot push the count past the cap.
-- 3. The week still runs Saturday to Friday. Awards are paid the first time the
--    quiz is opened once the week is over, which is Saturday 00:00 Cairo, and
--    the page shows that result as the announcement of the finished week.
--
-- Additive and idempotent. Existing answers and awards are untouched.

begin;

-- 1. Two more owner numbers -------------------------------------------------
alter table public.jc_quiz_settings
  add column if not exists answer_seconds integer not null default 20
    check (answer_seconds between 5 and 300);
alter table public.jc_quiz_settings
  add column if not exists daily_cap integer not null default 5
    check (daily_cap between 1 and 100);

-- 2. When each member was served the question -------------------------------
create table if not exists public.jc_quiz_serves (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.jc_quiz_questions(id) on delete cascade,
  served_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

alter table public.jc_quiz_serves enable row level security;
revoke all on table public.jc_quiz_serves from public, anon, authenticated;
grant all on table public.jc_quiz_serves to service_role;

-- 3. Settings the page may see ---------------------------------------------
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
    'award_3', s.award_3,
    'answer_seconds', s.answer_seconds,
    'daily_cap', s.daily_cap
  )
  from public.jc_quiz_settings as s
  where s.id = 1;
$function$;

revoke all on function public.jc_quiz_settings_public() from public, anon, authenticated;
grant execute on function public.jc_quiz_settings_public() to anon, authenticated;

-- 4. The finished week, as it was actually paid -----------------------------
create or replace function public.jc_quiz_last_week()
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_week date := public.jc_quiz_week_start(public.jc_quiz_cairo_today()) - 7;
  v_out jsonb;
begin
  select coalesce(
    pg_catalog.jsonb_agg(
      pg_catalog.jsonb_build_object(
        'rank', w.rank,
        'name', public.jc_quiz_display_name(w.user_id),
        'points', w.points
      ) order by w.rank
    ),
    '[]'::jsonb
  )
  into v_out
  from public.jc_quiz_week_awards as w
  where w.week_start = v_week;

  return pg_catalog.jsonb_build_object(
    'week_start', v_week,
    'week_end', v_week + 6,
    'winners', v_out
  );
end;
$function$;

revoke all on function public.jc_quiz_last_week() from public, anon, authenticated;
grant execute on function public.jc_quiz_last_week() to anon, authenticated;

-- 5. Today's question, the member's own clock, and the day's state ----------
create or replace function public.jc_quiz_today()
returns jsonb
language plpgsql
volatile
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_user uuid := auth.uid();
  v_now timestamptz := pg_catalog.statement_timestamp();
  v_today date := public.jc_quiz_cairo_today();
  v_week date := public.jc_quiz_week_start(public.jc_quiz_cairo_today());
  v_q public.jc_quiz_questions%rowtype;
  v_settings public.jc_quiz_settings%rowtype;
  v_answer public.jc_quiz_answers%rowtype;
  v_served timestamptz;
  v_deadline timestamptz;
  v_seconds integer;
  v_answered boolean := false;
  v_correct_count integer := 0;
  v_closed boolean := false;
  v_scorers jsonb := '[]'::jsonb;
  v_my_rank integer;
  v_my_points integer := 0;
  v_players integer := 0;
begin
  -- Pay any finished week before answering questions. This is what makes the
  -- Saturday announcement real: the week closes Friday midnight Cairo, and the
  -- first visit after that pays it and shows the result.
  perform public.jc_quiz_settle_due();

  select * into v_settings from public.jc_quiz_settings where id = 1;
  select * into v_q from public.jc_quiz_questions where play_date = v_today;

  if v_q.id is not null then
    select pg_catalog.count(*)::integer into v_correct_count
    from public.jc_quiz_answers as a
    where a.question_id = v_q.id and a.correct;
    v_closed := v_correct_count >= v_settings.daily_cap;

    select coalesce(
      pg_catalog.jsonb_agg(public.jc_quiz_display_name(a.user_id) order by a.created_at),
      '[]'::jsonb
    )
    into v_scorers
    from public.jc_quiz_answers as a
    where a.question_id = v_q.id and a.correct;
  end if;

  if v_q.id is not null and v_user is not null then
    -- The clock starts on the first serve and never restarts.
    insert into public.jc_quiz_serves (user_id, question_id, served_at)
    values (v_user, v_q.id, v_now)
    on conflict (user_id, question_id) do nothing;

    select s.served_at into v_served
    from public.jc_quiz_serves as s
    where s.user_id = v_user and s.question_id = v_q.id;

    v_deadline := v_served + pg_catalog.make_interval(secs => v_settings.answer_seconds);
    v_seconds := greatest(
      0,
      pg_catalog.floor(pg_catalog.date_part('epoch', v_deadline - v_now))::integer
    );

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
      'award_3', v_settings.award_3,
      'answer_seconds', v_settings.answer_seconds,
      'daily_cap', v_settings.daily_cap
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
    -- The answer is only revealed to a member who has answered, or once the day
    -- is closed and no further scoring is possible.
    'correct_index', case when v_answered or v_closed then v_q.correct_index end,
    'seconds_left', case when v_answered then 0 else coalesce(v_seconds, 0) end,
    'deadline_at', case when v_answered then null else v_deadline end,
    'closed', v_closed,
    'scorers', v_scorers,
    'scorers_count', v_correct_count,
    'my_rank', v_my_rank,
    'my_week_points', coalesce(v_my_points, 0),
    'players', v_players,
    'leaderboard', public.jc_quiz_leaderboard(v_week, 10),
    'last_week', public.jc_quiz_last_week()
  );
end;
$function$;

revoke all on function public.jc_quiz_today() from public, anon, authenticated;
grant execute on function public.jc_quiz_today() to anon, authenticated;

-- 6. Answer: the cap and the deadline are both decided here ------------------
create or replace function public.jc_quiz_answer(p_choice integer)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_user uuid := auth.uid();
  v_now timestamptz := pg_catalog.statement_timestamp();
  v_today date := public.jc_quiz_cairo_today();
  v_q public.jc_quiz_questions%rowtype;
  v_settings public.jc_quiz_settings%rowtype;
  v_existing public.jc_quiz_answers%rowtype;
  v_served timestamptz;
  v_correct_count integer := 0;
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

  -- One lock per question: the cap is counted and consumed in one step, so six
  -- simultaneous correct answers can never all land.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('jc_quiz_question:' || v_q.id::text));

  select pg_catalog.count(*)::integer into v_correct_count
  from public.jc_quiz_answers as a
  where a.question_id = v_q.id and a.correct;

  if v_correct_count >= v_settings.daily_cap then
    return pg_catalog.jsonb_build_object(
      'ok', false,
      'error', 'closed',
      'closed', true,
      'correct_index', v_q.correct_index,
      'scorers_count', v_correct_count
    );
  end if;

  -- The window starts when the question was served to this member. A member
  -- whose serve is missing gets one now rather than an answer without a clock.
  insert into public.jc_quiz_serves (user_id, question_id, served_at)
  values (v_user, v_q.id, v_now)
  on conflict (user_id, question_id) do nothing;

  select s.served_at into v_served
  from public.jc_quiz_serves as s
  where s.user_id = v_user and s.question_id = v_q.id;

  if v_served is null or v_now > v_served + pg_catalog.make_interval(secs => v_settings.answer_seconds) then
    return pg_catalog.jsonb_build_object(
      'ok', false,
      'error', 'timed_out',
      'timed_out', true,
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

  select pg_catalog.count(*)::integer into v_correct_count
  from public.jc_quiz_answers as a
  where a.question_id = v_q.id and a.correct;

  return pg_catalog.jsonb_build_object(
    'ok', true, 'already', false,
    'correct', v_correct,
    'points', v_points,
    'choice', p_choice,
    'correct_index', v_q.correct_index,
    'balance', v_balance,
    'closed', v_correct_count >= v_settings.daily_cap,
    'scorers_count', v_correct_count
  );
end;
$function$;

revoke all on function public.jc_quiz_answer(integer) from public, anon, authenticated;
grant execute on function public.jc_quiz_answer(integer) to authenticated;

-- 7. Admin: the two new numbers are editable like the rest ------------------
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
      'answer_seconds', v_settings.answer_seconds,
      'daily_cap', v_settings.daily_cap,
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
    'today_correct', (
      select pg_catalog.count(*)::integer
      from public.jc_quiz_answers as a
      join public.jc_quiz_questions as q on q.id = a.question_id
      where q.play_date = v_today and a.correct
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
  p_award_3 integer,
  p_answer_seconds integer,
  p_daily_cap integer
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
     or p_award_3 is null or p_award_3 < 0 or p_award_3 > 1000
     or p_answer_seconds is null or p_answer_seconds < 5 or p_answer_seconds > 300
     or p_daily_cap is null or p_daily_cap < 1 or p_daily_cap > 100 then
    return pg_catalog.jsonb_build_object('ok', false, 'error', 'invalid_value',
      'limits', pg_catalog.jsonb_build_object('points_correct', 100, 'award', 1000,
        'answer_seconds_min', 5, 'answer_seconds_max', 300, 'daily_cap', 100));
  end if;

  select * into v_before from public.jc_quiz_settings where id = 1;

  update public.jc_quiz_settings
  set points_correct = p_points_correct,
      award_1 = p_award_1,
      award_2 = p_award_2,
      award_3 = p_award_3,
      answer_seconds = p_answer_seconds,
      daily_cap = p_daily_cap,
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
        'award_3', v_before.award_3,
        'answer_seconds', v_before.answer_seconds,
        'daily_cap', v_before.daily_cap
      ),
      'after', pg_catalog.jsonb_build_object(
        'points_correct', p_points_correct,
        'award_1', p_award_1,
        'award_2', p_award_2,
        'award_3', p_award_3,
        'answer_seconds', p_answer_seconds,
        'daily_cap', p_daily_cap
      )
    )
  );

  return pg_catalog.jsonb_build_object(
    'ok', true,
    'settings', pg_catalog.jsonb_build_object(
      'points_correct', p_points_correct,
      'award_1', p_award_1,
      'award_2', p_award_2,
      'award_3', p_award_3,
      'answer_seconds', p_answer_seconds,
      'daily_cap', p_daily_cap
    )
  );
end;
$function$;

revoke all on function public.jc_quiz_admin_update(integer, integer, integer, integer, integer, integer)
  from public, anon, authenticated;
grant execute on function public.jc_quiz_admin_update(integer, integer, integer, integer, integer, integer)
  to authenticated;

-- The old four-argument version is replaced by the six-argument one above; drop
-- it so no caller can change the numbers while leaving the clock and cap alone.
drop function if exists public.jc_quiz_admin_update(integer, integer, integer, integer);

commit;
