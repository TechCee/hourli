import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import {
  createClient as createServiceClient,
  type SupabaseClient,
} from "@supabase/supabase-js"

/** Bootstrap allow-list from ADMIN_EMAILS (comma-separated). Fail-closed:
 *  unset means nobody is bootstrapped. */
export function adminEmailsFromEnv(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
}

export function isBootstrapAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false
  return adminEmailsFromEnv().includes(email.toLowerCase())
}

/** Service-role client (bypasses RLS). Throws if the key is missing. */
export function serviceClient(): SupabaseClient {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY not configured")
  return createServiceClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

/**
 * True if the given user is a platform owner (control-plane admin). Checks, in
 * order: ADMIN_EMAILS bootstrap, the legacy `superadmins` table (by user id,
 * self-readable under RLS), then an active `platform_admins` row (by email,
 * service-role only). Deliberately distinct from an org-level 'admin' role.
 */
export async function isPlatformAdminUser(
  supabase: SupabaseClient,
  user: { id: string; email?: string | null }
): Promise<boolean> {
  if (isBootstrapAdminEmail(user.email)) return true

  const { data: sa } = await supabase
    .from("superadmins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle()
  if (sa) return true

  if (user.email && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const { data: pa } = await serviceClient()
      .from("platform_admins")
      .select("id")
      .ilike("email", user.email)
      .eq("status", "active")
      .maybeSingle()
    if (pa) return true
  }

  return false
}

/**
 * Platform-admin API guard. Returns the authenticated platform admin, or a
 * ready-to-return error response (401 unauthenticated / 403 non-admin).
 */
export async function requireAdminApi(): Promise<
  { user: { id: string; email: string | null } } | { error: NextResponse }
> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) }
  }
  if (!(await isPlatformAdminUser(supabase, user))) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) }
  }
  return { user: { id: user.id, email: user.email ?? null } }
}

/**
 * Wraps {@link requireAdminApi} and, on success, hands back a service-role
 * client (`db`) that bypasses RLS for provisioning work.
 */
export async function requireDeploymentAdmin(): Promise<
  | { user: { id: string; email: string | null }; db: SupabaseClient }
  | { error: NextResponse }
> {
  const auth = await requireAdminApi()
  if ("error" in auth) return auth

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { error: NextResponse.json({ error: "Service role key not configured" }, { status: 500 }) }
  }
  return { user: auth.user, db: serviceClient() }
}
