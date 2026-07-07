import { NextResponse } from "next/server"
import { requireDeploymentAdmin } from "@/lib/control-auth"
import { normalizeHex, PLAN_IDS } from "@/lib/tenancy"
import {
  checkSubdomainAvailable,
  jsonError,
  logDeploymentEvent,
  normalizeSubdomain,
  teardownCompany,
  tenantUrl,
} from "../utils"

export const dynamic = "force-dynamic"

const SELECT_COLS =
  "id, name, subdomain, slug, status, is_demo, plan, brand_primary, brand_accent, primary_color, logo_url, invite_code, first_admin_email, provisioned_by, created_at"

// ── PATCH: update name / subdomain / plan / status / brand / logo ────────────
export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireDeploymentAdmin()
  if ("error" in auth) return auth.error
  const { user, db } = auth
  const { id } = await ctx.params

  const { data: prior, error: findError } = await db
    .from("companies")
    .select("id, status, subdomain")
    .eq("id", id)
    .maybeSingle()
  if (findError) return jsonError(findError.message, 500)
  if (!prior) return jsonError("Deployment not found", 404)

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return jsonError("Invalid JSON body", 400)
  }

  const patch: Record<string, unknown> = {}

  if (typeof body.name === "string") {
    const name = body.name.trim()
    if (name.length < 2 || name.length > 120) {
      return jsonError("Name must be between 2 and 120 characters", 400)
    }
    patch.name = name
  }

  if (body.subdomain !== undefined) {
    const subdomain = normalizeSubdomain(String(body.subdomain ?? ""))
    const availability = await checkSubdomainAvailable(db, subdomain, id)
    if (!availability.ok) return jsonError(availability.reason ?? "Subdomain unavailable", 409)
    patch.subdomain = subdomain
  }

  if (typeof body.plan === "string") {
    if (!(PLAN_IDS as readonly string[]).includes(body.plan)) return jsonError("Unknown plan", 400)
    patch.plan = body.plan
  }

  if (typeof body.status === "string") {
    if (body.status !== "active" && body.status !== "suspended") {
      return jsonError("Status must be active or suspended", 400)
    }
    patch.status = body.status
  }

  if (body.brandPrimary !== undefined) {
    const hex = normalizeHex(body.brandPrimary as string | null)
    patch.brand_primary = hex
    // Keep the tenant-theme colour in step with the brand primary.
    if (hex) patch.primary_color = hex
  }

  if (body.brandAccent !== undefined) {
    patch.brand_accent = normalizeHex(body.brandAccent as string | null)
  }

  if (body.logoUrl !== undefined) {
    patch.logo_url =
      typeof body.logoUrl === "string" && body.logoUrl.trim() ? body.logoUrl.trim() : null
  }

  if (Object.keys(patch).length === 0) return jsonError("No fields to update", 400)

  const { data: updated, error: updateError } = await db
    .from("companies")
    .update(patch)
    .eq("id", id)
    .select(SELECT_COLS)
    .single()

  if (updateError || !updated) {
    return jsonError(updateError?.message ?? "Failed to update deployment", 500)
  }

  // Classify the lifecycle transition for the audit log.
  const nextStatus = typeof patch.status === "string" ? patch.status : prior.status
  let action: "suspend" | "resume" | "update" = "update"
  if (prior.status === "active" && nextStatus === "suspended") action = "suspend"
  else if (prior.status === "suspended" && nextStatus === "active") action = "resume"

  await logDeploymentEvent(db, {
    organisationId: id,
    action,
    actorId: user.id,
    actorEmail: user.email,
    metadata: patch,
  })

  const host = request.headers.get("host")
  return NextResponse.json({
    deployment: { ...updated, url: updated.subdomain ? tenantUrl(updated.subdomain, host) : null },
  })
}

// ── DELETE: remove tenant + ALL its data (refuse demo) ───────────────────────
export async function DELETE(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireDeploymentAdmin()
  if ("error" in auth) return auth.error
  const { user, db } = auth
  const { id } = await ctx.params

  const result = await teardownCompany(db, id, user)
  if ("error" in result) return jsonError(result.error, result.status)

  return NextResponse.json({ ok: true, removedUsers: result.removedUsers })
}
