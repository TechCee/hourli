import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

/**
 * Neutral post-login landing used as the tenant "home". Routes each user to
 * their role area. Also the target the proxy redirects `/control/*` to when it
 * is hit on a tenant host.
 */
export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, company_id")
    .eq("id", user.id)
    .maybeSingle()

  if (!profile?.company_id) redirect("/auth/login")
  redirect(profile.role === "admin" ? "/admin/reports" : "/worker")
}
