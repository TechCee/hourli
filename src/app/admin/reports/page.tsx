import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ReportsView } from "@/components/admin/reports-view"

export default async function AdminReportsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("company_id, role")
    .eq("id", user.id)
    .single()

  if (!profile?.company_id || profile.role !== "admin") redirect("/worker")

  const { data: company } = await supabase
    .from("companies")
    .select("*")
    .eq("id", profile.company_id)
    .single()

  const { data: entries } = await supabase
    .from("time_entries")
    .select("*, profile:profiles(full_name, email, avatar_url)")
    .eq("company_id", profile.company_id)
    .order("date", { ascending: false })
    .limit(500)

  return <ReportsView entries={entries || []} company={company} />
}
