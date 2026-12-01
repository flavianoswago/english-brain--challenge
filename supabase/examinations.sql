-- Original practice examination attempts and results. Exam keys are kept in
-- server-only app/exams/exam-content.js and are never stored in student-readable tables.
create table if not exists public.examination_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  student_name text not null default 'Student',
  paper_number integer not null check (paper_number between 1 and 5),
  paper_title text not null,
  mode text not null check (mode in ('practice','exam')),
  status text not null check (status in ('in_progress','pending_review','submitted')) default 'in_progress',
  started_at timestamptz not null default now(),
  ends_at timestamptz,
  last_saved_at timestamptz,
  submitted_at timestamptz,
  answers jsonb not null default '{}'::jsonb,
  score integer check (score between 0 and 100),
  percentage integer check (percentage between 0 and 100),
  correct_count integer not null default 0 check (correct_count between 0 and 50),
  wrong_count integer not null default 0 check (wrong_count between 0 and 50),
  unanswered_count integer not null default 0 check (unanswered_count between 0 and 50),
  pending_marks integer not null default 0 check (pending_marks between 0 and 15),
  grade text,
  remarks text,
  topic_results jsonb not null default '[]'::jsonb,
  review_items jsonb not null default '[]'::jsonb,
  teacher_marks jsonb,
  teacher_feedback text,
  created_at timestamptz not null default now()
);
alter table public.examination_attempts add column if not exists student_name text not null default 'Student';
create index if not exists examination_attempts_student_date_idx on public.examination_attempts(student_id,submitted_at desc);
create index if not exists examination_attempts_paper_date_idx on public.examination_attempts(paper_number,submitted_at desc);
create index if not exists examination_attempts_pending_idx on public.examination_attempts(status,created_at desc) where status='pending_review';
alter table public.examination_attempts enable row level security;
drop policy if exists "Students and teachers read permitted examination attempts" on public.examination_attempts;
create policy "Students and teachers read permitted examination attempts" on public.examination_attempts for select to authenticated
  using(student_id=(select auth.uid()) or (select auth.jwt()->'app_metadata'->>'role') in ('admin','teacher'));
revoke insert,update,delete on public.examination_attempts from anon,authenticated;
grant select on public.examination_attempts to authenticated;
grant all on public.examination_attempts to service_role;

