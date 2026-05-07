-- ============================================================
-- Hourli — Supabase Database Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- 1. Companies table
create table if not exists public.companies (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  logo_url      text,
  primary_color text not null default '#6366f1',
  invite_code   text not null unique,
  created_at    timestamptz not null default now()
);

-- 2. Profiles table (extends Supabase auth.users)
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  company_id  uuid references public.companies(id) on delete set null,
  role        text not null check (role in ('admin', 'worker')) default 'worker',
  full_name   text not null,
  email       text not null,
  avatar_url  text,
  created_at  timestamptz not null default now()
);

-- 3. Time entries table
create table if not exists public.time_entries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  company_id  uuid not null references public.companies(id) on delete cascade,
  date        date not null,
  hours       numeric(4,2) not null check (hours > 0 and hours <= 24),
  description text,
  project     text,
  created_at  timestamptz not null default now(),
  unique(user_id, date)
);

-- 4. Superadmins table (control panel access)
create table if not exists public.superadmins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Row Level Security
-- ============================================================

alter table public.companies    enable row level security;
alter table public.profiles     enable row level security;
alter table public.time_entries enable row level security;
alter table public.superadmins  enable row level security;

-- ============================================================
-- Helper function (SECURITY DEFINER bypasses RLS, preventing
-- infinite recursion in policies that need to read profiles)
-- ============================================================

create or replace function public.get_auth_profile()
returns table(company_id uuid, role text)
language sql
security definer
stable
set search_path = public
as $$
  select company_id, role from public.profiles where id = auth.uid();
$$;

-- ============================================================
-- Superadmins policies
-- ============================================================

create policy "Superadmins can read own record" on public.superadmins
  for select using (user_id = auth.uid());

-- ============================================================
-- Companies policies
-- ============================================================

-- Anyone can look up a company by invite_code during registration
create policy "Allow invite code lookup" on public.companies
  for select using (true);

-- Admins and workers can read their own company
create policy "Company members can read own company" on public.companies
  for select using (
    id in (select p.company_id from public.get_auth_profile() p)
  );

create policy "Allow company creation" on public.companies
  for insert with check (true);

create policy "Admins can update own company" on public.companies
  for update using (
    id in (select p.company_id from public.get_auth_profile() p where p.role = 'admin')
  );

-- ============================================================
-- Profiles policies
-- ============================================================

create policy "Users can read own profile" on public.profiles
  for select using (id = auth.uid());

-- Uses get_auth_profile() (SECURITY DEFINER) to avoid infinite recursion
create policy "Admins can read company profiles" on public.profiles
  for select using (
    exists (
      select 1 from public.get_auth_profile() p
      where p.role = 'admin' and p.company_id = profiles.company_id
    )
  );

create policy "Users can update own profile" on public.profiles
  for update using (id = auth.uid());

create policy "Allow profile creation" on public.profiles
  for insert with check (id = auth.uid());

-- ============================================================
-- Time entries policies
-- ============================================================

create policy "Workers can read own entries" on public.time_entries
  for select using (user_id = auth.uid());

create policy "Workers can insert own entries" on public.time_entries
  for insert with check (user_id = auth.uid());

create policy "Workers can update own entries" on public.time_entries
  for update using (user_id = auth.uid());

create policy "Workers can delete own entries" on public.time_entries
  for delete using (user_id = auth.uid());

-- Uses get_auth_profile() to avoid indirect recursion through profiles
create policy "Admins can read company entries" on public.time_entries
  for select using (
    exists (
      select 1 from public.get_auth_profile() p
      where p.role = 'admin' and p.company_id = time_entries.company_id
    )
  );

-- ============================================================
-- Indexes
-- ============================================================

create index if not exists idx_profiles_company     on public.profiles(company_id);
create index if not exists idx_time_entries_user    on public.time_entries(user_id);
create index if not exists idx_time_entries_company on public.time_entries(company_id);
create index if not exists idx_time_entries_date    on public.time_entries(date);
create index if not exists idx_companies_invite     on public.companies(invite_code);

-- ============================================================
-- Auto-create profile trigger
-- ============================================================

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $func$
begin
  insert into public.profiles (id, full_name, email, role, company_id)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'worker'),
    nullif(new.raw_user_meta_data->>'company_id', '')::uuid
  )
  on conflict (id) do update set
    full_name  = excluded.full_name,
    email      = excluded.email,
    role       = excluded.role,
    company_id = coalesce(excluded.company_id, profiles.company_id);
  return new;
end;
$func$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
