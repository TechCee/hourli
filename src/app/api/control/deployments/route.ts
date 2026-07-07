import { NextResponse } from "next/server"
import { requireDeploymentAdmin } from "@/lib/control-auth"
import { normalizeHex, PLAN_IDS } from "@/lib/tenancy"
import {
  checkSubdomainAvailable,
  jsonError,
  logDeploymentEvent,
  normalizeSubdomain,
  slugifyOrg,
  tenantUrl,
} from "./utils"

export const dynamic = "force-dynamic"

const SELECT_COLS =
  "id, name, subdomain, slug, status, is_demo, plan, brand_primary, brand_accent, primary_color, logo_url, invite_code, first_admin_email, provisioned_by, created_at"

function generateInviteCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

function isEmail(v: unknown): v is string {
  return typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
}

// ── GET: list every tenant deployment (subdomain set), newest first ──────────
export async function GET(request: Request) {
  const auth = await requireDeploymentAdmin()
  if ("error" in auth) return auth.error
  const { db } = auth

  const { data, error } = await db
    .from("companies")
    .select(SELECT_COLS)
    .not("subdomain", "is", null)
    .order("created_at", { ascending: false })

  if (error) return jsonError(error.message, 500)

  const host = request.headers.get("host")
  const deployments = (data ?? []).map((d) => ({
    ...d,
    url: d.subdomain ? tenantUrl(d.subdomain, host) : null,
  }))

  return NextResponse.json({ deployments })
}

// ── POST: provision a new tenant ─────────────────────────────────────────────
export async function POST(request: Request) {
  const auth = await requireDeploymentAdmin()
  if ("error" in auth) return auth.error
  const { user, db } = auth

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return jsonError("Invalid JSON body", 400)
  }

  // Validate inputs.
  const name = typeof body.name === "string" ? body.name.trim() : ""
  if (name.length < 2 || name.length > 120) {
    return jsonError("Name must be between 2 and 120 characters", 400)
  }

  const subdomain = normalizeSubdomain(String(body.subdomain ?? ""))
  const firstAdminEmail = body.firstAdminEmail
  if (!isEmail(firstAdminEmail)) return jsonError("A valid first admin email is required", 400)

  const plan =
    typeof body.plan === "string" && (PLAN_IDS as readonly string[]).includes(body.plan)
      ? body.plan
      : "starter"
  const brandPrimary = normalizeHex(body.brandPrimary as string | null)
  const brandAccent = normalizeHex(body.brandAccent as string | null)
  const logoUrl =
    typeof body.logoUrl === "string" && body.logoUrl.trim() ? body.logoUrl.trim() : null

  // Subdomain availability (409 on conflict).
  const availability = await checkSubdomainAvailable(db, subdomain)
  if (!availability.ok) return jsonError(availability.reason ?? "Subdomain unavailable", 409)

  const host = request.headers.get("host")

  // 1. Insert the org with a pre-generated id so we can roll it back cleanly.
  const orgId = crypto.randomUUID()
  const inviteCode = generateInviteCode()
  const { data: org, error: orgError } = await db
    .from("companies")
    .insert({
      id: orgId,
      name,
      slug: `${slugifyOrg(name)}-${subdomain}`,
      subdomain,
      status: "active",
      is_demo: false,
      plan,
      brand_primary: brandPrimary,
      brand_accent: brandAccent,
      // Keep the legacy tenant-theme colour in sync with the brand primary.
      primary_color: brandPrimary ?? "#6366f1",
      logo_url: logoUrl,
      invite_code: inviteCode,
      provisioned_by: user.id,
      first_admin_email: firstAdminEmail,
    })
    .select(SELECT_COLS)
    .single()

  if (orgError || !org) {
    return jsonError(orgError?.message ?? "Failed to create deployment", 500)
  }

  // Compensating rollback for any later failure.
  const rollback = async () => {
    await db.from("companies").delete().eq("id", orgId)
  }

  // 2. Invite the first admin.
  const { data: invited, error: inviteError } = await db.auth.admin.inviteUserByEmail(
    firstAdminEmail,
    {
      data: {
        invited_org_id: orgId,
        invited_role: "admin",
        // Keys the existing handle_new_user trigger understands, so the profile
        // is linked to the org on insert.
        company_id: orgId,
        role: "admin",
        full_name: firstAdminEmail.split("@")[0],
      },
      redirectTo: `${tenantUrl(subdomain, host)}/auth/callback?next=/auth/set-password`,
    }
  )

  if (inviteError || !invited?.user) {
    await rollback()
    return jsonError(inviteError?.message ?? "Failed to invite first admin", 500)
  }

  // 3. Upsert the invited user into profiles as an admin of the new org.
  const { error: profileError } = await db.from("profiles").upsert(
    {
      id: invited.user.id,
      full_name: firstAdminEmail.split("@")[0],
      email: firstAdminEmail,
      role: "admin",
      company_id: orgId,
    },
    { onConflict: "id" }
  )

  if (profileError) {
    // Undo the invite side effect, then the org.
    await db.auth.admin.deleteUser(invited.user.id).catch(() => {})
    await rollback()
    return jsonError(`Failed to link first admin: ${profileError.message}`, 500)
  }

  // 4. Audit log.
  await logDeploymentEvent(db, {
    organisationId: orgId,
    action: "create",
    actorId: user.id,
    actorEmail: user.email,
    metadata: { subdomain, plan, first_admin_email: firstAdminEmail },
  })

  return NextResponse.json(
    { deployment: { ...org, url: tenantUrl(subdomain, host) } },
    { status: 201 }
  )
}
