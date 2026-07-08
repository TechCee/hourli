import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

/** Hard timeout for every network call made from the proxy so a slow upstream
 *  can never stall page loads. Fails toward "unauthenticated". */
export const PROXY_FETCH_TIMEOUT_MS = 3000

export function timeoutFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), PROXY_FETCH_TIMEOUT_MS)
  return fetch(input, { ...init, signal: controller.signal }).finally(() =>
    clearTimeout(timer)
  )
}

/** Builds a request-scoped Supabase client for the proxy, with session
 *  auto-refresh disabled and a bounded fetch. */
export function createProxyClient(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false },
      global: { fetch: timeoutFetch },
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )
  return { supabase, getResponse: () => supabaseResponse }
}

/** Standard session refresh + unauthenticated redirect for app routes. */
export async function updateSession(request: NextRequest) {
  const { supabase, getResponse } = createProxyClient(request)

  const { data: { user } } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname
  const isAuthRoute = pathname.startsWith("/auth")
  const isPublicControlRoute = pathname === "/control/login" || pathname === "/control/reset-password"
  const isPublicRoute = pathname === "/" || isAuthRoute || isPublicControlRoute

  // Only the entry auth pages bounce an already-signed-in user into the app.
  // Callback / set-password / confirm must stay reachable *with* a session so
  // an invited user can finish onboarding (verify link → set their password).
  const isEntryAuthRoute = pathname === "/auth/login" || pathname === "/auth/register" || pathname === "/control/login"

  if (!user && !isPublicRoute) {
    const url = request.nextUrl.clone()
    url.pathname = "/auth/login"
    return NextResponse.redirect(url)
  }

  if (user && isEntryAuthRoute) {
    // Superadmins belong in the control panel, not the main app
    const { data: sa } = await supabase
      .from("superadmins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle()

    if (sa) {
      const url = request.nextUrl.clone()
      url.pathname = "/control"
      return NextResponse.redirect(url)
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, company_id")
      .eq("id", user.id)
      .maybeSingle()

    if (profile?.company_id) {
      const url = request.nextUrl.clone()
      url.pathname = profile.role === "admin" ? "/admin/reports" : "/worker"
      return NextResponse.redirect(url)
    }

    return getResponse()
  }

  return getResponse()
}
