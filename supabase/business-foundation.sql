-- English Brain Challenge business foundation (Stage 1 only).
-- This migration adds configuration/catalog tables for future business features.
-- It does not create subscriptions, charge users, process payments, or alter quiz data.

create table if not exists public.business_settings (
  setting_key text primary key,
  setting_value jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  constraint business_settings_key_not_blank check (length(trim(setting_key)) > 0)
);

create table if not exists public.subscription_plans (
  plan_id uuid primary key default gen_random_uuid(),
  plan_code text not null unique,
  name text not null,
  description text not null default '',
  price_kes numeric(12,2) not null default 0 check (price_kes >= 0),
  billing_interval text not null default 'monthly'
    check (billing_interval in ('monthly', 'annual', 'one_time')),
  features jsonb not null default '[]'::jsonb
    check (jsonb_typeof(features) = 'array'),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint subscription_plans_code_not_blank check (length(trim(plan_code)) > 0),
  constraint subscription_plans_name_not_blank check (length(trim(name)) > 0)
);

create table if not exists public.school_packages (
  package_id uuid primary key default gen_random_uuid(),
  package_code text not null unique,
  name text not null,
  description text not null default '',
  price_kes numeric(12,2) not null default 0 check (price_kes >= 0),
  student_limit integer not null check (student_limit > 0),
  teacher_limit integer not null default 1 check (teacher_limit > 0),
  duration_days integer not null default 365 check (duration_days > 0),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint school_packages_code_not_blank check (length(trim(package_code)) > 0),
  constraint school_packages_name_not_blank check (length(trim(name)) > 0)
);

create index if not exists subscription_plans_active_idx
  on public.subscription_plans (is_active, name);
create index if not exists school_packages_active_idx
  on public.school_packages (is_active, name);

alter table public.business_settings enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.school_packages enable row level security;

drop policy if exists "admins manage business settings" on public.business_settings;
create policy "admins manage business settings" on public.business_settings
  for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "public read active subscription plans" on public.subscription_plans;
create policy "public read active subscription plans" on public.subscription_plans
  for select to anon, authenticated using (is_active);
drop policy if exists "admins manage subscription plans" on public.subscription_plans;
create policy "admins manage subscription plans" on public.subscription_plans
  for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "public read active school packages" on public.school_packages;
create policy "public read active school packages" on public.school_packages
  for select to anon, authenticated using (is_active);
drop policy if exists "admins manage school packages" on public.school_packages;
create policy "admins manage school packages" on public.school_packages
  for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

revoke all on public.business_settings, public.subscription_plans, public.school_packages
  from anon, authenticated;
grant select on public.subscription_plans, public.school_packages to anon, authenticated;
grant select, insert, update, delete
  on public.business_settings, public.subscription_plans, public.school_packages
  to authenticated;
grant all on public.business_settings, public.subscription_plans, public.school_packages
  to service_role;

