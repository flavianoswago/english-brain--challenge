-- Add result details and a configurable examination pass mark.
-- Apply this migration in the Supabase SQL editor before deploying the app changes.
alter table public.examination_attempts
  add column if not exists total_questions integer,
  add column if not exists total_marks integer,
  add column if not exists pass_mark integer,
  add column if not exists passed boolean;

create table if not exists public.examination_settings (
  id boolean primary key default true check (id),
  pass_mark integer not null default 50 check (pass_mark between 0 and 100),
  updated_at timestamptz not null default now()
);

insert into public.examination_settings (id, pass_mark)
values (true, 50)
on conflict (id) do nothing;

alter table public.examination_settings enable row level security;
revoke all on public.examination_settings from anon, authenticated;
grant all on public.examination_settings to service_role;
