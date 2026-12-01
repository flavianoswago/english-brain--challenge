-- Relational database integration for English Brain Challenge.
-- Run after grading-system.sql. Safe to re-run; existing quiz_results are retained.

create table if not exists public.students (
  student_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  profile_information jsonb not null default '{}'::jsonb,
  registration_date timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.sync_student_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.students (student_id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)), lower(new.email))
  on conflict (student_id) do update set
    full_name = excluded.full_name,
    email = excluded.email,
    updated_at = now();
  return new;
end;
$$;
drop trigger if exists on_auth_user_profile_created on auth.users;
create trigger on_auth_user_profile_created after insert or update of email, raw_user_meta_data
on auth.users for each row execute function public.sync_student_profile();
insert into public.students(student_id,full_name,email)
select id,coalesce(raw_user_meta_data->>'full_name',split_part(email,'@',1)),lower(email)
from auth.users
on conflict(student_id) do update set full_name=excluded.full_name,email=excluded.email,updated_at=now();

create table if not exists public.subjects (
  subject_id uuid primary key default gen_random_uuid(),
  subject_code text not null unique,
  subject_name text not null unique,
  description text not null default '',
  created_at timestamptz not null default now()
);
insert into public.subjects(subject_code, subject_name, description) values
 ('spelling','Spelling','Spelling patterns and word forms.'),
 ('grammar','Grammar','Sentence structure and grammar.'),
 ('vocabulary','Vocabulary','Word meanings and usage.'),
 ('punctuation','Punctuation','Punctuation and capitalization.'),
 ('reading','Reading and Comprehension','Reading passages and comprehension.'),
 ('mixed','Mixed English','Mixed English skills.')
on conflict(subject_code) do update set subject_name=excluded.subject_name, description=excluded.description;

create table if not exists public.quizzes (
  quiz_id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(subject_id) on delete restrict,
  quiz_code text not null unique,
  quiz_title text not null,
  description text not null default '',
  difficulty_level text not null check (difficulty_level in ('Beginner','Intermediate','Advanced')),
  total_marks integer not null check (total_marks > 0),
  created_at timestamptz not null default now()
);
insert into public.quizzes(subject_id, quiz_code, quiz_title, description, difficulty_level, total_marks)
select s.subject_id, s.subject_code || '_' || d.level,
  case s.subject_code when 'reading' then 'Reading Comprehension Challenge' when 'mixed' then 'Mixed English Challenge' else initcap(s.subject_code) || ' Challenge' end,
  'English Brain Challenge ' || lower(d.level) || ' quiz.', d.level,
  case when s.subject_code='mixed' then 5 else 3 end
from public.subjects s cross join (values ('Beginner'),('Intermediate'),('Advanced')) as d(level)
where s.subject_code in ('spelling','grammar','vocabulary','punctuation','reading','mixed')
on conflict(quiz_code) do update set quiz_title=excluded.quiz_title, total_marks=excluded.total_marks;

create table if not exists public.questions (
  question_id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(quiz_id) on delete cascade,
  question_text text not null,
  question_type text not null default 'multiple_choice',
  answer_options jsonb not null default '[]'::jsonb,
  correct_answer text not null,
  marks integer not null default 1 check (marks > 0),
  explanation text not null default '',
  created_at timestamptz not null default now(),
  unique (quiz_id, question_text)
);
create index if not exists questions_quiz_idx on public.questions(quiz_id);

create table if not exists public.quiz_attempts (
  attempt_id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(student_id) on delete cascade,
  quiz_id uuid not null references public.quizzes(quiz_id) on delete restrict,
  started_at timestamptz not null default now(),
  completion_time timestamptz,
  attempt_status text not null default 'in_progress' check (attempt_status in ('in_progress','completed','abandoned')),
  created_at timestamptz not null default now()
);
create index if not exists quiz_attempts_student_date_idx on public.quiz_attempts(student_id, started_at desc);
create index if not exists quiz_attempts_quiz_status_idx on public.quiz_attempts(quiz_id, attempt_status);

create table if not exists public.quiz_answers (
  answer_id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.quiz_attempts(attempt_id) on delete cascade,
  question_id uuid references public.questions(question_id) on delete set null,
  question_text_snapshot text not null,
  student_answer text not null default '',
  is_correct boolean not null,
  marks_awarded integer not null default 0 check (marks_awarded >= 0),
  created_at timestamptz not null default now(),
  unique(attempt_id, question_text_snapshot)
);
create index if not exists quiz_answers_attempt_idx on public.quiz_answers(attempt_id);

create table if not exists public.results (
  result_id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(student_id) on delete cascade,
  quiz_id uuid not null references public.quizzes(quiz_id) on delete restrict,
  attempt_id uuid not null unique references public.quiz_attempts(attempt_id) on delete cascade,
  student_name text not null,
  quiz_title text not null,
  subject text not null,
  difficulty text not null,
  total_questions integer not null check (total_questions > 0),
  correct_answers integer not null check (correct_answers between 0 and total_questions),
  wrong_answers integer not null check (wrong_answers = total_questions - correct_answers),
  total_marks integer not null check (total_marks > 0),
  marks_awarded integer not null check (marks_awarded between 0 and total_marks),
  percentage integer not null check (percentage between 0 and 100),
  grade text not null,
  remarks text not null,
  answers jsonb not null default '[]'::jsonb,
  completed_at timestamptz not null default now(),
  check (marks_awarded = correct_answers),
  check (percentage = round(marks_awarded::numeric * 100 / total_marks))
);
create index if not exists results_student_date_idx on public.results(student_id, completed_at desc);
create index if not exists results_subject_date_idx on public.results(subject, completed_at desc);
create index if not exists results_completed_date_idx on public.results(completed_at desc);

create table if not exists public.learning_progress (
  progress_id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(student_id) on delete cascade,
  subject_id uuid not null references public.subjects(subject_id) on delete cascade,
  completed_activities jsonb not null default '[]'::jsonb,
  completed_activity_count integer not null default 0,
  graded_quiz_count integer not null default 0,
  average_score numeric(5,2) not null default 0 check (average_score between 0 and 100),
  last_activity_date timestamptz,
  unique(student_id, subject_id)
);
alter table public.learning_progress add column if not exists graded_quiz_count integer not null default 0;
create index if not exists learning_progress_student_idx on public.learning_progress(student_id);

-- Keep the already deployed quiz_results table working for current app versions.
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

create table if not exists public.grading_scale (
  minimum_percentage integer primary key check (minimum_percentage between 0 and 100),
  grade text not null,
  remarks text not null
);
insert into public.grading_scale(minimum_percentage,grade,remarks) values
 (80,'A','Excellent'),(70,'B','Very Good'),(60,'C','Good'),(50,'D','Fair'),(0,'E','Needs Improvement')
on conflict(minimum_percentage) do nothing;

-- A server-only service-role RPC writes all records as one transaction.
create or replace function public.save_graded_quiz_attempt(p_student_id uuid, p_student_name text, p_subject text, p_difficulty text, p_started_at timestamptz, p_payload jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_quiz public.quizzes%rowtype;
  v_attempt_id uuid := gen_random_uuid();
  v_result_id uuid := gen_random_uuid();
  v_completed_at timestamptz := now();
  v_started_at timestamptz := now();
  v_item jsonb;
begin
  if coalesce(auth.role(),'') <> 'service_role' then raise exception 'forbidden'; end if;
  if p_started_at is not null and p_started_at <= v_completed_at and p_started_at >= v_completed_at - interval '4 hours' then v_started_at := p_started_at; end if;
  select q.* into v_quiz from public.quizzes q
    join public.subjects s using(subject_id)
    where s.subject_code=p_subject and q.difficulty_level=p_difficulty
    limit 1;
  if v_quiz.quiz_id is null then raise exception 'quiz not configured'; end if;
  if (p_payload->>'totalQuestions')::integer <= 0
    or (p_payload->>'correctAnswers')::integer < 0
    or (p_payload->>'correctAnswers')::integer > (p_payload->>'totalQuestions')::integer
    or jsonb_typeof(p_payload->'answers') <> 'array'
    or jsonb_array_length(p_payload->'answers') <> (p_payload->>'totalQuestions')::integer
    or (p_payload->>'marksAwarded')::integer <> (p_payload->>'correctAnswers')::integer
    or (p_payload->>'percentage')::integer <> round((p_payload->>'marksAwarded')::numeric * 100 / (p_payload->>'totalMarks')::numeric)
  then raise exception 'invalid grading payload'; end if;

  insert into public.quiz_attempts(attempt_id,student_id,quiz_id,started_at,completion_time,attempt_status)
  values(v_attempt_id,p_student_id,v_quiz.quiz_id,v_started_at,v_completed_at,'completed');
  for v_item in select value from jsonb_array_elements(p_payload->'answers') loop
    insert into public.quiz_answers(attempt_id,question_id,question_text_snapshot,student_answer,is_correct,marks_awarded)
    values(v_attempt_id,
      (select question_id from public.questions where quiz_id=v_quiz.quiz_id and question_text=v_item->>'prompt' limit 1),
      v_item->>'prompt',coalesce(v_item->>'selected',''),coalesce((v_item->>'isCorrect')::boolean,false),
      case when coalesce((v_item->>'isCorrect')::boolean,false) then 1 else 0 end);
  end loop;
  insert into public.results(result_id,student_id,quiz_id,attempt_id,student_name,quiz_title,subject,difficulty,total_questions,correct_answers,wrong_answers,total_marks,marks_awarded,percentage,grade,remarks,answers,completed_at)
  values(v_result_id,p_student_id,v_quiz.quiz_id,v_attempt_id,p_student_name,v_quiz.quiz_title,p_subject,p_difficulty,
    (p_payload->>'totalQuestions')::integer,(p_payload->>'correctAnswers')::integer,(p_payload->>'wrongAnswers')::integer,
    (p_payload->>'totalMarks')::integer,(p_payload->>'marksAwarded')::integer,(p_payload->>'percentage')::integer,
    p_payload->>'grade',p_payload->>'remarks',p_payload->'answers',v_completed_at);
  -- Legacy table retained for compatibility with existing dashboards and result links.
  insert into public.quiz_results(id,student_id,student_name,quiz_title,subject,difficulty,total_questions,correct_answers,wrong_answers,total_marks,marks_awarded,percentage,grade,remarks,answers,completed_at)
  values(v_result_id,p_student_id,p_student_name,v_quiz.quiz_title,p_subject,p_difficulty,
    (p_payload->>'totalQuestions')::integer,(p_payload->>'correctAnswers')::integer,(p_payload->>'wrongAnswers')::integer,
    (p_payload->>'totalMarks')::integer,(p_payload->>'marksAwarded')::integer,(p_payload->>'percentage')::integer,
    p_payload->>'grade',p_payload->>'remarks',p_payload->'answers',v_completed_at);
  insert into public.learning_progress(student_id,subject_id,completed_activities,completed_activity_count,graded_quiz_count,average_score,last_activity_date)
  select p_student_id,s.subject_id,jsonb_build_array(jsonb_build_object('kind','quiz','result_id',v_result_id,'percentage',(p_payload->>'percentage')::integer)),1,1,(p_payload->>'percentage')::numeric,v_completed_at
  from public.subjects s where s.subject_code=p_subject
  on conflict(student_id,subject_id) do update set
    completed_activities=learning_progress.completed_activities || excluded.completed_activities,
    average_score=round((learning_progress.average_score*learning_progress.graded_quiz_count+excluded.average_score)/(learning_progress.graded_quiz_count+1),2),
    completed_activity_count=learning_progress.completed_activity_count+1,
    graded_quiz_count=learning_progress.graded_quiz_count+1,
    last_activity_date=excluded.last_activity_date;
  return jsonb_build_object('attempt_id',v_attempt_id,'result_id',v_result_id,'completed_at',v_completed_at);
end;
$$;
revoke all on function public.save_graded_quiz_attempt(uuid,text,text,text,timestamptz,jsonb) from public, anon, authenticated;
grant execute on function public.save_graded_quiz_attempt(uuid,text,text,text,timestamptz,jsonb) to service_role;

create or replace function public.record_learning_activity(p_student_id uuid,p_subject text,p_activity jsonb)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(auth.role(),'') <> 'service_role' then raise exception 'forbidden'; end if;
  if p_subject not in ('spelling','grammar','vocabulary','punctuation','reading') then raise exception 'invalid subject'; end if;
  insert into public.learning_progress(student_id,subject_id,completed_activities,completed_activity_count,last_activity_date)
  select p_student_id,s.subject_id,jsonb_build_array(p_activity || jsonb_build_object('completed_at',now())),1,now()
  from public.subjects s where s.subject_code=p_subject
  on conflict(student_id,subject_id) do update set
    completed_activities=learning_progress.completed_activities || excluded.completed_activities,
    completed_activity_count=learning_progress.completed_activity_count+1,
    last_activity_date=excluded.last_activity_date;
end;
$$;
revoke all on function public.record_learning_activity(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.record_learning_activity(uuid,text,jsonb) to service_role;

-- Row-level access. Correct answers remain private in questions.
alter table public.students enable row level security;
alter table public.subjects enable row level security;
alter table public.quizzes enable row level security;
alter table public.questions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.quiz_answers enable row level security;
alter table public.results enable row level security;
alter table public.learning_progress enable row level security;
alter table public.quiz_results enable row level security;
alter table public.grading_scale enable row level security;

drop policy if exists "students read own profile" on public.students;
create policy "students read own profile" on public.students for select to authenticated using(student_id=(select auth.uid()) or (select auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "students update own profile" on public.students;
create policy "students update own profile" on public.students for update to authenticated using(student_id=(select auth.uid())) with check(student_id=(select auth.uid()));
drop policy if exists "admins manage students" on public.students;
create policy "admins manage students" on public.students for all to authenticated using((select auth.jwt()->'app_metadata'->>'role')='admin') with check((select auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "authenticated read subjects" on public.subjects;
create policy "authenticated read subjects" on public.subjects for select to authenticated using(true);
drop policy if exists "admins manage subjects" on public.subjects;
create policy "admins manage subjects" on public.subjects for all to authenticated using((select auth.jwt()->'app_metadata'->>'role')='admin') with check((select auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "authenticated read quizzes" on public.quizzes;
create policy "authenticated read quizzes" on public.quizzes for select to authenticated using(true);
drop policy if exists "admins manage quizzes" on public.quizzes;
create policy "admins manage quizzes" on public.quizzes for all to authenticated using((select auth.jwt()->'app_metadata'->>'role')='admin') with check((select auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "admins manage questions" on public.questions;
create policy "admins manage questions" on public.questions for all to authenticated using((select auth.jwt()->'app_metadata'->>'role')='admin') with check((select auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "students read own attempts" on public.quiz_attempts;
create policy "students read own attempts" on public.quiz_attempts for select to authenticated using(student_id=(select auth.uid()) or (select auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "students read own answers" on public.quiz_answers;
create policy "students read own answers" on public.quiz_answers for select to authenticated using(exists(select 1 from public.quiz_attempts a where a.attempt_id=quiz_answers.attempt_id and (a.student_id=(select auth.uid()) or (select auth.jwt()->'app_metadata'->>'role')='admin')));
drop policy if exists "students read own results" on public.results;
create policy "students read own results" on public.results for select to authenticated using(student_id=(select auth.uid()) or (select auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "students read own progress" on public.learning_progress;
create policy "students read own progress" on public.learning_progress for select to authenticated using(student_id=(select auth.uid()) or (select auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "students read own legacy results" on public.quiz_results;
create policy "students read own legacy results" on public.quiz_results for select to authenticated using(student_id=(select auth.uid()) or (select auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "anyone reads grading scale" on public.grading_scale;
create policy "anyone reads grading scale" on public.grading_scale for select to anon,authenticated using(true);

revoke all on public.students,public.quiz_attempts,public.quiz_answers,public.results,public.learning_progress from anon,authenticated;
grant select on public.students to authenticated;
grant update(full_name,profile_information) on public.students to authenticated;
grant select on public.subjects,public.quizzes,public.quiz_attempts,public.quiz_answers,public.results,public.learning_progress,public.quiz_results,public.grading_scale to authenticated;
grant insert,delete on public.students to authenticated;
grant insert,update,delete on public.subjects,public.quizzes,public.questions to authenticated;
grant update on public.quizzes,public.questions to authenticated;
grant select on public.questions to authenticated;
grant select on public.grading_scale to anon;
revoke all on public.questions from anon,authenticated;
grant all on public.students,public.subjects,public.quizzes,public.questions,public.quiz_attempts,public.quiz_answers,public.results,public.learning_progress,public.quiz_results,public.grading_scale to service_role;
