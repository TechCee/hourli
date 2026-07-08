import { NextResponse, type NextRequest } from "next/server"
import { parseHost } from "@/lib/tenancy/host"
import { createProxyClient, updateSession, timeoutFetch } from "@/lib/supabase/middleware"

const rootConfigured = () => !!process.env.NEXT_PUBLIC_ROOT_DOMAIN

function redirect(request: NextRequest, pathname: string, search = ""): NextResponse {
  const url = request.nextUrl.clone()
  url.pathname = pathname
  url.search = search
  return NextResponse.redirect(url)
}

function rewrite(request: NextRequest, pathname: string): NextResponse {
  const url = request.nextUrl.clone()
  url.pathname = pathname
  return NextResponse.rewrite(url)
}

/**
 * Resolve a tenant subdomain to `{ found, status }` via a raw PostgREST call
 * with a hard timeout — never instantiate the full client here, never hang.
 * Returns null when resolution is impossible (no service key) so the caller can
 * fail open in dev; on any error/timeout returns `{ found: false }` (fail safe).
 */
async function lookupTenant(
  subdomain: string
): Promise<{ found: boolean; status?: string } | null> {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!serviceKey || !url) return null

  try {
    const endpoint = `${url}/rest/v1/companies?select=id,status&subdomain=ilike.${encodeURIComponent(
      subdomain
    )}&limit=1`
    const res = await timeoutFetch(endpoint, {
      headers: { apikey: serviceKey, authorization: `Bearer ${serviceKey}` },
    })
    if (!res.ok) return { found: false }
    const rows = (await res.json()) as Array<{ status?: string }>
    if (!Array.isArray(rows) || rows.length === 0) return { found: false }
    return { found: true, status: rows[0].status }
  } catch {
    return { found: false }
  }
}

/** Control-plane (platform-admin) gating — reachable only on non-tenant hosts.
 *  Authoritative admin check happens in the /control layout + API guards; here
 *  we only require a session. */
async function handleControlRoute(request: NextRequest): Promise<NextResponse> {
  const pathname = request.nextUrl.pathname
  if (pathname === "/control/login" || pathname === "/control/reset-password") {
    return NextResponse.next({ request })
  }

  const { supabase, getResponse } = createProxyClient(request)
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect(request, "/control/login")
  return getResponse()
}

async function handleTenantHost(
  request: NextRequest,
  subdomain: string
): Promise<NextResponse> {
  const pathname = request.nextUrl.pathname

  // The control plane never serves on a tenant host.
  if (pathname === "/control" || pathname.startsWith("/control/")) {
    return redirect(request, "/dashboard")
  }

  // Resolve the org (bounded). null = unverifiable (dev / no service key) → allow.
  const tenant = await lookupTenant(subdomain)
  if (tenant) {
    if (!tenant.found) return rewrite(request, "/workspace-not-found")
    if (tenant.status === "suspended" && !pathname.startsWith("/auth")) {
      return redirect(request, "/auth/login", "?error=workspace_suspended")
    }
  }

  // Invite-only: no open signup path (invite-code /auth/register stays).
  if (pathname === "/auth/signup") return redirect(request, "/contact")

  // Tenant root lands in the workspace dashboard.
  if (pathname === "/") return redirect(request, "/dashboard")

  return updateSession(request)
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { kind, subdomain } = parseHost(request.headers.get("host"))
  const pathname = request.nextUrl.pathname

  // ── Tenant host ──────────────────────────────────────────────
  if (kind === "tenant" && subdomain) {
    return handleTenantHost(request, subdomain)
  }

  // ── Admin host (admin.<root>): alias into the control panel ──
  if (kind === "admin") {
    if (pathname.startsWith("/control")) return handleControlRoute(request)
    if (pathname.startsWith("/api") || pathname.startsWith("/auth")) {
      return updateSession(request)
    }
    return redirect(request, "/control")
  }

  // ── Marketing host (apex / www / preview / localhost) ────────
  if (pathname.startsWith("/control")) return handleControlRoute(request)

  // In production, sign-in/sign-up happen on the tenant's own subdomain.
  if (rootConfigured()) {
    if (pathname === "/auth/signup") return redirect(request, "/contact")
    if (pathname === "/auth/login") return redirect(request, "/contact")
  }

  return updateSession(request)
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
