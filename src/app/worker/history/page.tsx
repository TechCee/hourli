import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { WorkerHistory } from "@/components/worker/worker-history"

export default async function WorkerHistoryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: entries } = await supabase
    .from("time_entries")
    .select("*")
    .eq("user_id", user.id)
    .order("date", { ascending: false })
    .limit(100)

  const totalHours = (entries || []).reduce((s, e) => s + e.hours, 0)
  const thisMonth = new Date().toISOString().slice(0, 7)
  const monthlyHours = (entries || [])
    .filter(e => e.date.startsWith(thisMonth))
    .reduce((s, e) => s + e.hours, 0)

  return <WorkerHistory entries={entries || []} totalHours={totalHours} monthlyHours={monthlyHours} />
}
