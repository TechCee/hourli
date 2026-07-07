-- ============================================================
-- Hourli — Deployments (subdomain multi-tenancy) Setup
-- Run this in your Supabase SQL Editor AFTER supabase-schema.sql
-- ============================================================
-- This layers subdomain-based multi-tenancy on top of the
-- existing invite-code company model. Each `companies` row is a
-- tenant "deployment" reachable at <subdomain>.<root-domain>.
-- ============================================================

-- ------------------------------------------------------------
-- 1. Extend the companies table with tenancy + branding fields
-- ------------------------------------------------------------
alter table public.companies
  add column if not exists subdomain         text,
  add column if not exists slug              text,
  add column if not exists status            text not null default 'active'
                                             check (status in ('active', 'suspended')),
  add column if not exists is_demo           boolean not null default false,
  add column if not exists plan              text not null default 'starter',
  add column if not exists brand_primary     text,
  add column if not exists brand_accent      text,
  add column if not exists logo_url          text,
  add column if not exists provisioned_by    uuid references auth.users(id) on delete set null,
  add column if not exists first_admin_email text;

-- Subdomains are unique (case-insensitive) across all tenants.
create unique index if not exists idx_companies_subdomain
  on public.companies (lower(subdomain))
  where subdomain is not null;

-- ------------------------------------------------------------
-- 2. Reserved subdomains — first labels that may never be used
-- ------------------------------------------------------------
create table if not exists public.reserved_subdomains (
  subdomain  text primary key,
  created_at timestamptz not null default now()
);

insert into public.reserved_subdomains (subdomain) values
  ('www'), ('app'), ('api'), ('admin'), ('control'), ('dashboard'),
  ('auth'), ('login'), ('signup'), ('register'), ('account'), ('billing'),
  ('mail'), ('email'), ('smtp'), ('ftp'), ('ns1'), ('ns2'), ('mx'),
  ('cdn'), ('assets'), ('static'), ('media'), ('img'), ('images'),
  ('status'), ('support'), ('help'), ('docs'), ('blog'), ('news'),
  ('about'), ('legal'), ('privacy'), ('terms'), ('security'),
  ('staging'), ('dev'), ('test'), ('demo'), ('preview'), ('internal'),
  ('hourli'), ('root'), ('system'), ('superadmin'), ('platform')
on conflict (subdomain) do nothing;

-- ------------------------------------------------------------
-- 3. Provisioning / lifecycle audit log
-- ------------------------------------------------------------
create table if not exists public.tenant_provisioning_events (
  id              uuid primary key default gen_random_uuid(),
  organisation_id uuid references public.companies(id) on delete set null,
  action          text not null check (action in ('create', 'suspend', 'resume', 'update', 'delete')),
  actor_id        uuid,
  actor_email     text,
  metadata        jsonb not null default '{}'::jsonb,
  created_at      timestamptz not null default now()
);

create index if not exists idx_tenant_events_org
  on public.tenant_provisioning_events (organisation_id);
create index if not exists idx_tenant_events_created
  on public.tenant_provisioning_events (created_at desc);

-- ------------------------------------------------------------
-- 4. Row Level Security
-- ------------------------------------------------------------
-- Both tables are only ever accessed by the platform via the
-- service-role key (which bypasses RLS). Enable RLS with no
-- permissive policies so anon/authenticated clients get nothing.
alter table public.reserved_subdomains        enable row level security;
alter table public.tenant_provisioning_events enable row level security;

-- ============================================================
-- 5. Public branding storage bucket
-- ============================================================
-- Tenant logos are uploaded to a public bucket named `branding`.
-- Storage buckets cannot be created reliably from plain SQL across
-- Supabase versions, so create it once via the Dashboard or CLI:
--
--   Dashboard → Storage → New bucket → name: "branding", Public: ON
--
-- or with the CLI / SQL helper if storage schema is available:
--
--   insert into storage.buckets (id, name, public)
--   values ('branding', 'branding', true)
--   on conflict (id) do nothing;
-- ============================================================
