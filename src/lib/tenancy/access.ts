/**
 * Pure host↔org access evaluation — the critical security step that RLS alone
 * cannot provide: a valid session for tenant A must be rejected on tenant B's
 * subdomain. Kept side-effect free so it is unit-testable; callers map the
 * returned code to a redirect.
 */

import type { HostKind } from "./host"

export type AccessError =
  | "workspace_not_found"
  | "workspace_suspended"
  | "wrong_workspace"
  | "invite_required"

export interface OrgLite {
  id: string
  status: string | null
}

export interface ProfileLite {
  /** The org the profile belongs to (`profiles.company_id` in this app). */
  organisationId: string | null
}

export type AccessResult = { ok: true } | { ok: false; error: AccessError }

/**
 * @param kind    host class from parseHost
 * @param org     org resolved from the subdomain (null if none)
 * @param profile the signed-in user's profile
 */
export function evaluateTenantAccess(
  kind: HostKind,
  org: OrgLite | null,
  profile: ProfileLite
): AccessResult {
  // Control plane / marketing have their own guards; only tenant hosts bind.
  if (kind !== "tenant") return { ok: true }
  if (!org) return { ok: false, error: "workspace_not_found" }
  if (org.status === "suspended") return { ok: false, error: "workspace_suspended" }
  if (!profile.organisationId) return { ok: false, error: "invite_required" }
  if (org.id !== profile.organisationId) return { ok: false, error: "wrong_workspace" }
  return { ok: true }
}

/** Where to send the browser for a given access failure. */
export function accessRedirectPath(error: AccessError): string {
  if (error === "workspace_not_found") return "/workspace-not-found"
  return `/auth/login?error=${error}`
}
