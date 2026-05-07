import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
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

  const { data: { user } } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname
  const isAuthRoute = pathname.startsWith("/auth")
  const isPublicRoute = pathname === "/" || isAuthRoute

  if (!user && !isPublicRoute) {
    const url = request.nextUrl.clone()
    url.pathname = "/auth/login"
    return NextResponse.redirect(url)
  }

  if (user && isAuthRoute) {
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

    // Only redirect users who have a fully set-up profile with a company
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, company_id")
      .eq("id", user.id)
      .maybeSingle()

    if (profile?.company_id) {
      const url = request.nextUrl.clone()
      url.pathname = profile.role === "admin" ? "/admin" : "/worker"
      return NextResponse.redirect(url)
    }

    // No usable profile — let them reach the auth page so they can sign in
    // with a different account or sign up properly
    return supabaseResponse
  }

  return supabaseResponse
}
