-- ============================================================
-- Hourli — Multi-tenancy hardening (run AFTER supabase-schema.sql
-- and supabase-deployments-setup.sql)
-- ============================================================
-- Adds the platform-admin table, invite-only signup, and locks the
-- control-plane tables to service-role access only.
-- ============================================================

-- ------------------------------------------------------------
-- 1. Platform admins (control-plane owners)
-- ------------------------------------------------------------
-- Distinct from an org-level 'admin' role: these are Hourli staff who
-- can reach the Deployment Hub. Bootstrap via the ADMIN_EMAILS env var;
-- rows here are the persistent allow-list.
create table if not exists public.platform_admins (
  id         uuid primary key default gen_random_uuid(),
  email      text unique not null,
  full_name  text,
  status     text not null default 'active' check (status in ('active', 'disabled')),
  added_by   uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Keep the existing superadmins table working; platform_admins is additive.

-- Extra reserved subdomain from the canonical list.
insert into public.reserved_subdomains (subdomain) values ('portal')
on conflict (subdomain) do nothing;

-- ------------------------------------------------------------
-- 2. Lock control-plane tables to the service role only
-- ------------------------------------------------------------
-- RLS is already enabled on reserved_subdomains and
-- tenant_provisioning_events. Revoking table grants from anon /
-- authenticated is belt-and-suspenders: only the service-role key
-- (used by control-plane APIs) may touch these.
alter table public.platform_admins enable row level security;

revoke all on public.platform_admins        from anon, authenticated;
revoke all on public.reserved_subdomains     from anon, authenticated;
revoke all on public.tenant_provisioning_events from anon, authenticated;

-- ------------------------------------------------------------
-- 3. Tenant-data isolation
-- ------------------------------------------------------------
-- Tenant tables (time_entries, profiles) are ALREADY org-isolated by the
-- policies in supabase-schema.sql via get_auth_profile() (company_id +
-- per-user scoping). Those are strictly tighter than a blanket
-- `company_id = my_company` policy, so we deliberately DO NOT add a
-- broader permissive policy here (it would widen write access).
--
-- Pattern to reuse for any NEW tenant table:
--   alter table public.<table> enable row level security;
--   create policy "org_isolation" on public.<table> for all
--     using (company_id = (select company_id from public.profiles where id = auth.uid()));

-- ------------------------------------------------------------
-- 4. Invite-only signup
-- ------------------------------------------------------------
-- Replaces the permissive trigger. A new auth user is attached to an
-- existing org ONLY when invited:
--   * platform_admin = true            → no org profile (staff account)
--   * invited_org_id  (control invite) → join that org
--   * company_id      (invite-code)    → join that org (existing flow)
--   * otherwise                        → REFUSED (no implicit org creation)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $func$
declare
  v_org  uuid;
  v_role text;
begin
  -- Platform-admin bootstrap: managed in platform_admins/superadmins,
  -- never gets a tenant profile row.
  if coalesce((new.raw_user_meta_data->>'platform_admin')::boolean, false) then
    return new;
  end if;

  -- Accept the control-plane invite OR the existing invite-code join.
  v_org := nullif(
    coalesce(new.raw_user_meta_data->>'invited_org_id',
             new.raw_user_meta_data->>'company_id'),
    ''
  )::uuid;

  v_role := coalesce(new.raw_user_meta_data->>'invited_role',
                     new.raw_user_meta_data->>'role',
                     'worker');

  if v_org is null then
    raise exception 'invite_required: sign-ups must be invited to an organisation';
  end if;

  insert into public.profiles (id, full_name, email, role, company_id)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    case when v_role = 'admin' then 'admin' else 'worker' end,
    v_org
  )
  on conflict (id) do update set
    full_name  = excluded.full_name,
    email      = excluded.email,
    role       = excluded.role,
    company_id = coalesce(excluded.company_id, profiles.company_id);

  return new;
end;
$func$;

-- Trigger already exists from supabase-schema.sql; recreate to be safe.
create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
