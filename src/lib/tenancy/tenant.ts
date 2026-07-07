import "server-only"
import { cache } from "react"
import { headers } from "next/headers"
import { createClient as createServiceClient } from "@supabase/supabase-js"
import { parseHost, type HostKind } from "./host"

/** Tenant org as surfaced to server components / route handlers. */
export interface TenantOrg {
  id: string
  name: string
  slug: string | null
  subdomain: string | null
  status: string | null
  is_demo: boolean | null
  brand_primary: string | null
  brand_accent: string | null
  logo_url: string | null
  plan: string | null
}

function serviceClient() {
  return createServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
}

/**
 * Resolve an org by subdomain (case-insensitive). Memoised per request so the
 * lookup happens at most once even if several components ask for it.
 */
export const resolveTenantBySubdomain = cache(
  async (subdomain: string): Promise<TenantOrg | null> => {
    if (!subdomain || !process.env.SUPABASE_SERVICE_ROLE_KEY) return null
    const db = serviceClient()
    const { data } = await db
      .from("companies")
      .select(
        "id, name, slug, subdomain, status, is_demo, brand_primary, brand_accent, logo_url, plan"
      )
      .ilike("subdomain", subdomain)
      .maybeSingle()
    return (data as TenantOrg | null) ?? null
  }
)

export interface TenantContext {
  kind: HostKind
  subdomain: string | null
  org: TenantOrg | null
}

/**
 * Per-request tenant context: classify the host, then resolve the org only for
 * tenant hosts. Middleware classifies; server code resolves.
 */
export const getTenantContext = cache(async (): Promise<TenantContext> => {
  const host = (await headers()).get("host")
  const { kind, subdomain } = parseHost(host)
  const org = kind === "tenant" && subdomain ? await resolveTenantBySubdomain(subdomain) : null
  return { kind, subdomain, org }
})
