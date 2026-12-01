-- Run once in the Supabase SQL editor. Results are written only by the server
-- with the service role key; users can read only their own rows unless admin.
create table if not exists public.quiz_results (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  student_name text not null,
  quiz_title text not null,
  subject text not null,
  difficulty text not null,
  total_questions integer not null check (total_questions > 0),
  correct_answers integer not null check (correct_answers >= 0 and correct_answers <= total_questions),
  wrong_answers integer not null check (wrong_answers = total_questions - correct_answers),
  total_marks integer not null check (total_marks = total_questions),
  marks_awarded integer not null check (marks_awarded = correct_answers),
  percentage integer not null check (percentage between 0 and 100),
  grade text not null,
  remarks text not null,
  answers jsonb not null default '[]'::jsonb,
  completed_at timestamptz not null default now()
);
create index if not exists quiz_results_student_date_idx on public.quiz_results (student_id, completed_at desc);
create index if not exists quiz_results_subject_date_idx on public.quiz_results (subject, completed_at desc);
alter table public.quiz_results enable row level security;
drop policy if exists "Students and admins read quiz results" on public.quiz_results;
create policy "Students and admins read quiz results" on public.quiz_results for select to authenticated
  using (student_id = (select auth.uid()) or (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
revoke insert, update, delete on public.quiz_results from anon, authenticated;
grant select on public.quiz_results to authenticated;

create table if not exists public.grading_scale (
  minimum_percentage integer primary key check (minimum_percentage between 0 and 100),
  grade text not null,
  remarks text not null
);
alter table public.grading_scale enable row level security;
drop policy if exists "Anyone can read grading scale" on public.grading_scale;
create policy "Anyone can read grading scale" on public.grading_scale for select to anon, authenticated using (true);
grant select on public.grading_scale to anon, authenticated;
insert into public.grading_scale (minimum_percentage, grade, remarks) values
  (80, 'A', 'Excellent'), (70, 'B', 'Very Good'), (60, 'C', 'Good'), (50, 'D', 'Fair'), (0, 'E', 'Needs Improvement')
on conflict (minimum_percentage) do nothing;
