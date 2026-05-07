import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { UsersTable } from "@/components/admin/users-table"

export default async function AdminUsersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: adminProfile } = await supabase
    .from("profiles")
    .select("company_id, role")
    .eq("id", user.id)
    .single()

  if (!adminProfile?.company_id || adminProfile.role !== "admin") redirect("/worker")

  const { data: workers } = await supabase
    .from("profiles")
    .select("*")
    .eq("company_id", adminProfile.company_id)
    .eq("role", "worker")
    .order("full_name")

  const workerIds = (workers || []).map(w => w.id)

  const { data: entrySummary } = workerIds.length > 0
    ? await supabase
        .from("time_entries")
        .select("user_id, hours, date")
        .in("user_id", workerIds)
    : { data: [] }

  const workerStats = (workers || []).map(worker => {
    const entries = (entrySummary || []).filter(e => e.user_id === worker.id)
    const totalHours = entries.reduce((s, e) => s + e.hours, 0)
    const lastEntry = entries.sort((a, b) => b.date.localeCompare(a.date))[0]
    return { ...worker, totalHours, lastEntry: lastEntry?.date || null, entryCount: entries.length }
  })

  return <UsersTable workers={workerStats} />
}
