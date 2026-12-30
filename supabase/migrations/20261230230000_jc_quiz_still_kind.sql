-- The "which work is this shot from?" question no longer uses a poster: a poster
-- carries the title in big letters and answers the question by itself. It uses a
-- textless still instead, so the kind says 'still' rather than 'poster'.
alter table public.jc_quiz_questions drop constraint if exists jc_quiz_questions_kind_check;
alter table public.jc_quiz_questions
  add constraint jc_quiz_questions_kind_check
  check (kind in ('still', 'poster', 'overview', 'year'));
