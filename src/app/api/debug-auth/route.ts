import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  const supabase = await createClient()

  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ step: "NO_SESSION", authError: authError?.message ?? null })
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, email, role, company_id")
    .eq("id", user.id)
    .maybeSingle()

  const { data: sa } = await supabase
    .from("superadmins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle()

  const { data: company, error: companyError } = profile?.company_id
    ? await supabase.from("companies").select("id, name").eq("id", profile.company_id).maybeSingle()
    : { data: null, error: null }

  return NextResponse.json({
    step: "HAS_SESSION",
    user: { id: user.id, email: user.email },
    isSuperadmin: !!sa,
    profile: profile ?? null,
    profileError: profileError?.message ?? null,
    company: company ?? null,
    companyError: companyError?.message ?? null,
    verdict:
      sa ? "→ would redirect to /control" :
      profile?.company_id && profile?.role === "admin" ? "→ would redirect to /admin" :
      profile?.company_id && profile?.role === "worker" ? "→ would redirect to /worker" :
      "→ no valid profile, would stay on /auth/login",
  })
}
