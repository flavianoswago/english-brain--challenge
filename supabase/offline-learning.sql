-- Offline activity queue synchronization. Client-reported practice summaries
-- remain explicitly unverified and are separate from official grades.
-- Run after database-integration.sql.

create table if not exists public.offline_activity_sync (
  event_id uuid primary key,
  student_id uuid not null references auth.users(id) on delete cascade,
  subject_code text not null check (subject_code in ('spelling','grammar','vocabulary','punctuation','reading')),
  synced_at timestamptz not null default now()
);

alter table public.offline_activity_sync enable row level security;
revoke all on public.offline_activity_sync from anon, authenticated;
grant all on public.offline_activity_sync to service_role;

create table if not exists public.offline_quiz_attempts (
  event_id uuid primary key references public.offline_activity_sync(event_id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  quiz_content_id text not null,
  total_questions integer not null check (total_questions between 1 and 100),
  correct_answers integer not null check (correct_answers >= 0 and correct_answers <= total_questions),
  answered_questions integer not null check (answered_questions >= correct_answers and answered_questions <= total_questions),
  verified boolean not null default false check (verified = false),
  completed_at timestamptz not null
);

create index if not exists offline_quiz_attempts_student_date_idx
  on public.offline_quiz_attempts(student_id, completed_at desc);
alter table public.offline_quiz_attempts enable row level security;
drop policy if exists "students read own offline practice summaries" on public.offline_quiz_attempts;
create policy "students read own offline practice summaries" on public.offline_quiz_attempts
  for select to authenticated using (student_id = (select auth.uid()));
revoke all on public.offline_quiz_attempts from anon, authenticated;
grant select on public.offline_quiz_attempts to authenticated;
grant all on public.offline_quiz_attempts to service_role;

create or replace function public.sync_offline_activity(
  p_student_id uuid,
  p_event_id uuid,
  p_subject text,
  p_kind text,
  p_title text,
  p_content_id text,
  p_completed_at timestamptz,
  p_quiz_summary jsonb default null
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  inserted_count integer;
begin
  if coalesce(auth.role(), '') <> 'service_role' then raise exception 'forbidden'; end if;
  if p_subject not in ('spelling','grammar','vocabulary','punctuation','reading') then raise exception 'invalid subject'; end if;
  if p_event_id is null or p_student_id is null then raise exception 'missing event identity'; end if;
  if p_completed_at is null or p_completed_at > now() + interval '5 minutes' then raise exception 'invalid completion time'; end if;

  insert into public.offline_activity_sync(event_id, student_id, subject_code)
  values (p_event_id, p_student_id, p_subject)
  on conflict (event_id) do nothing;
  get diagnostics inserted_count = row_count;
  if inserted_count = 0 then return false; end if;

  perform public.record_learning_activity(
    p_student_id,
    p_subject,
    jsonb_build_object(
      'kind', left(coalesce(p_kind, 'offline_practice'), 24),
      'title', left(coalesce(p_title, 'Offline learning activity'), 120),
      'content_id', left(coalesce(p_content_id, ''), 100),
      'offline_completed_at', p_completed_at
    )
  );
  if p_quiz_summary is not null then
    if jsonb_typeof(p_quiz_summary) <> 'object'
      or coalesce(p_quiz_summary ->> 'total', '') !~ '^[0-9]{1,3}$'
      or coalesce(p_quiz_summary ->> 'correct', '') !~ '^[0-9]{1,3}$'
      or coalesce(p_quiz_summary ->> 'answered', '') !~ '^[0-9]{1,3}$'
    then raise exception 'invalid offline quiz summary'; end if;
    insert into public.offline_quiz_attempts(event_id, student_id, quiz_content_id, total_questions, correct_answers, answered_questions, completed_at)
    values (
      p_event_id,
      p_student_id,
      left(coalesce(p_content_id, ''), 100),
      (p_quiz_summary ->> 'total')::integer,
      (p_quiz_summary ->> 'correct')::integer,
      (p_quiz_summary ->> 'answered')::integer,
      p_completed_at
    );
  end if;
  return true;
end;
$$;

revoke all on function public.sync_offline_activity(uuid,uuid,text,text,text,text,timestamptz,jsonb) from public, anon, authenticated;
grant execute on function public.sync_offline_activity(uuid,uuid,text,text,text,text,timestamptz,jsonb) to service_role;
