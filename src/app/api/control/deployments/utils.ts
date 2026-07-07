import { NextResponse } from "next/server"
import type { SupabaseClient } from "@supabase/supabase-js"
import { rootDomain } from "@/lib/tenancy"

/**
 * Subdomain validation. (This repo has no `zod` dependency, so the schema is a
 * small hand-rolled equivalent exposing `safeParse`.)
 *
 * Rules: 3–63 chars; lowercase alphanumeric labels separated by dots; each
 * label may contain hyphens internally but not at the edges.
 */
const SUBDOMAIN_RE =
  /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*$/

export const SubdomainSchema = {
  safeParse(value: unknown): { success: true; data: string } | { success: false; error: string } {
    if (typeof value !== "string") return { success: false, error: "Subdomain is required" }
    if (value.length < 3) return { success: false, error: "Subdomain must be at least 3 characters" }
    if (value.length > 63) return { success: false, error: "Subdomain must be at most 63 characters" }
    if (!SUBDOMAIN_RE.test(value)) {
      return { success: false, error: "Use lowercase letters, numbers and hyphens only" }
    }
    return { success: true, data: value }
  },
}

/** Cleans user input toward a valid subdomain (does not guarantee validity). */
export function normalizeSubdomain(value: string): string {
  let v = (value ?? "").trim().toLowerCase()
  v = v.replace(/^https?:\/\//, "") // strip protocol
  v = v.split("/")[0] // strip trailing path
  v = v.replace(/\s+/g, "-") // spaces → hyphens
  v = v.replace(/[^a-z0-9.-]/g, "") // drop anything else
  return v
}

/** Slugifies a company name: lowercase, non-alphanumerics → "-", trimmed, ≤48. */
export function slugifyOrg(name: string): string {
  return (name ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/g, "")
}

export interface AvailabilityResult {
  ok: boolean
  reason?: string
}

/**
 * Validates format, rejects reserved first-labels, and rejects a subdomain
 * already held by another org (case-insensitive). `exceptOrgId` excludes the
 * org being updated from the conflict check.
 */
export async function checkSubdomainAvailable(
  db: SupabaseClient,
  subdomain: string,
  exceptOrgId?: string
): Promise<AvailabilityResult> {
  const parsed = SubdomainSchema.safeParse(subdomain)
  if (!parsed.success) return { ok: false, reason: parsed.error }

  const firstLabel = parsed.data.split(".")[0]

  const { data: reserved } = await db
    .from("reserved_subdomains")
    .select("subdomain")
    .eq("subdomain", firstLabel)
    .maybeSingle()
  if (reserved) return { ok: false, reason: "That subdomain is reserved" }

  let query = db.from("companies").select("id").ilike("subdomain", parsed.data)
  if (exceptOrgId) query = query.neq("id", exceptOrgId)
  const { data: taken } = await query.maybeSingle()
  if (taken) return { ok: false, reason: "That subdomain is already taken" }

  return { ok: true }
}

export type DeploymentAction = "create" | "suspend" | "resume" | "update" | "delete"

export interface DeploymentEvent {
  organisationId: string | null
  action: DeploymentAction
  actorId: string | null
  actorEmail: string | null
  metadata?: Record<string, unknown>
}

/** Appends a row to `tenant_provisioning_events`. Failures are swallowed so a
 *  logging hiccup never breaks a successful mutation. */
export async function logDeploymentEvent(db: SupabaseClient, event: DeploymentEvent): Promise<void> {
  await db.from("tenant_provisioning_events").insert({
    organisation_id: event.organisationId,
    action: event.action,
    actor_id: event.actorId,
    actor_email: event.actorEmail,
    metadata: event.metadata ?? {},
  })
}

/**
 * Builds a tenant's workspace URL. On a Vercel preview host, subdomains do not
 * resolve, so the preview host itself is returned.
 */
export function tenantUrl(subdomain: string, hostHeader: string | null | undefined): string {
  const host = (hostHeader ?? "").split(":")[0].toLowerCase()
  if (host.endsWith(".vercel.app")) {
    return `https://${(hostHeader ?? "").split(":")[0]}`
  }
  const root = rootDomain(hostHeader)
  const proto = root.startsWith("localhost") || /^\d{1,3}(\.\d{1,3}){3}/.test(root) ? "http" : "https"
  return `${proto}://${subdomain}.${root}`
}

export function jsonError(msg: string, status: number): NextResponse {
  return NextResponse.json({ error: msg }, { status })
}

/**
 * Completely removes a company and ALL of its data.
 *
 * `profiles.company_id` is `on delete set null`, so deleting the company alone
 * would orphan its members' profile + auth rows. So we tear members down first:
 * deleting each auth user cascades their `profiles` row (and their
 * `time_entries`), then the company delete cascades any company-scoped
 * `time_entries` that remain. Demo companies are protected.
 *
 * The delete event is logged BEFORE deletion because the event's FK to the
 * company is `on delete set null`.
 */
export async function teardownCompany(
  db: SupabaseClient,
  id: string,
  actor: { id: string; email: string | null }
): Promise<{ ok: true; removedUsers: number } | { error: string; status: number }> {
  const { data: org, error: findError } = await db
    .from("companies")
    .select("id, name, subdomain, is_demo")
    .eq("id", id)
    .maybeSingle()
  if (findError) return { error: findError.message, status: 500 }
  if (!org) return { error: "Company not found", status: 404 }
  if (org.is_demo) return { error: "demo deployment cannot be deleted", status: 409 }

  await logDeploymentEvent(db, {
    organisationId: id,
    action: "delete",
    actorId: actor.id,
    actorEmail: actor.email,
    metadata: { name: org.name, subdomain: org.subdomain },
  })

  // Remove every member account (cascades their profiles + time entries).
  const { data: members } = await db.from("profiles").select("id").eq("company_id", id)
  let removedUsers = 0
  for (const m of members ?? []) {
    const { error } = await db.auth.admin.deleteUser(m.id)
    if (!error) removedUsers++
  }

  const { error: deleteError } = await db.from("companies").delete().eq("id", id)
  if (deleteError) return { error: deleteError.message, status: 500 }

  return { ok: true, removedUsers }
}
