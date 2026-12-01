-- Per-account accessibility preferences for English Brain Challenge.
-- Run after the existing Supabase database integration migration.

create table if not exists public.accessibility_preferences (
  student_id uuid primary key references auth.users(id) on delete cascade,
  preferences jsonb not null default '{"size":"medium","theme":"light","contrast":false,"readableFont":false,"lineSpacing":"normal"}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint accessibility_preferences_object check (jsonb_typeof(preferences) = 'object'),
  constraint accessibility_preferences_size check (not (preferences ? 'size') or preferences ->> 'size' in ('small','medium','large')),
  constraint accessibility_preferences_theme check (not (preferences ? 'theme') or preferences ->> 'theme' in ('light','dark')),
  constraint accessibility_preferences_contrast check (not (preferences ? 'contrast') or jsonb_typeof(preferences -> 'contrast') = 'boolean'),
  constraint accessibility_preferences_font check (not (preferences ? 'readableFont') or jsonb_typeof(preferences -> 'readableFont') = 'boolean'),
  constraint accessibility_preferences_spacing check (not (preferences ? 'lineSpacing') or preferences ->> 'lineSpacing' in ('normal','relaxed','wide'))
);

alter table public.accessibility_preferences enable row level security;

drop policy if exists "students read own accessibility preferences" on public.accessibility_preferences;
create policy "students read own accessibility preferences" on public.accessibility_preferences
  for select to authenticated using (student_id = (select auth.uid()));
drop policy if exists "students create own accessibility preferences" on public.accessibility_preferences;
create policy "students create own accessibility preferences" on public.accessibility_preferences
  for insert to authenticated with check (student_id = (select auth.uid()));
drop policy if exists "students update own accessibility preferences" on public.accessibility_preferences;
create policy "students update own accessibility preferences" on public.accessibility_preferences
  for update to authenticated
  using (student_id = (select auth.uid()))
  with check (student_id = (select auth.uid()));

revoke all on public.accessibility_preferences from anon, authenticated;
grant select, insert, update on public.accessibility_preferences to authenticated;
grant all on public.accessibility_preferences to service_role;
