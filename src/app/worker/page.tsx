import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { LogHoursForm } from "@/components/worker/log-hours-form"

export default async function WorkerPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, company_id, full_name, role")
    .eq("id", user.id)
    .single()

  if (!profile?.company_id) return (
    <div className="text-center py-16">
      <p style={{color: "var(--muted-foreground)"}}>You&apos;re not linked to a company. Please contact your administrator.</p>
    </div>
  )

  const today = new Date().toISOString().split("T")[0]
  const { data: todayEntry } = await supabase
    .from("time_entries")
    .select("*")
    .eq("user_id", user.id)
    .eq("date", today)
    .maybeSingle()

  return (
    <LogHoursForm
      userId={user.id}
      companyId={profile.company_id}
      fullName={profile.full_name}
      existingEntry={todayEntry}
    />
  )
}
