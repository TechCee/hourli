import "server-only"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getTenantContext } from "@/lib/tenancy/tenant"
import { evaluateTenantAccess, accessRedirectPath } from "@/lib/tenancy/access"

/**
 * Loads the signed-in user's profile and enforces the host↔org binding.
 *
 * This is the critical security step RLS cannot provide: a valid session for
 * tenant A must be refused on tenant B's subdomain. On any access failure the
 * request is redirected (never returns for a failing user).
 *
 * On non-tenant hosts (marketing/admin/localhost dev) the binding is a no-op,
 * so the single-domain app keeps working unchanged.
 */
export async function getProfile() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("*, company:companies(*)")
    .eq("id", user.id)
    .single()

  // Uninvited / half-provisioned accounts have no usable profile.
  if (!profile) redirect("/auth/login?error=invite_required")

  const { kind, org } = await getTenantContext()
  const access = evaluateTenantAccess(
    kind,
    org ? { id: org.id, status: org.status } : null,
    { organisationId: profile.company_id }
  )
  if (!access.ok) redirect(accessRedirectPath(access.error))

  return { user, profile, org, kind }
}
