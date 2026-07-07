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
  const companyId = profile.company_id

  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0]
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString().split("T")[0]
  const thirtyDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30).toISOString().split("T")[0]

  const [
    { data: company },
    { data: entries },
    { count: totalUsers },
    { data: monthlyEntries },
    { data: todayEntries },
    { data: rangeEntries },
    { data: workerProfiles },
  ] = await Promise.all([
    supabase.from("companies").select("*").eq("id", companyId).single(),
    supabase
      .from("time_entries")
      .select("*, profile:profiles(full_name, email, avatar_url)")
      .eq("company_id", companyId)
      .order("date", { ascending: false })
      .limit(500),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("company_id", companyId).eq("role", "worker"),
    supabase.from("time_entries").select("hours").eq("company_id", companyId).gte("date", startOfMonth),
    supabase.from("time_entries").select("user_id, hours").eq("company_id", companyId).eq("date", today),
    supabase.from("time_entries").select("date, hours, user_id").eq("company_id", companyId).gte("date", thirtyDaysAgo).order("date"),
    supabase.from("profiles").select("id, full_name, email, avatar_url").eq("company_id", companyId).eq("role", "worker"),
  ])

  const totalHoursThisMonth = (monthlyEntries || []).reduce((s, e) => s + e.hours, 0)
  const totalHoursToday = (todayEntries || []).reduce((s, e) => s + e.hours, 0)
  const activeUsersToday = new Set((todayEntries || []).map((e) => e.user_id)).size

  // Hours per day over the last 30 days
  const hoursMap: Record<string, number> = {}
  ;(rangeEntries || []).forEach((e) => {
    hoursMap[e.date] = (hoursMap[e.date] || 0) + e.hours
  })
  const hoursPerDay = Object.entries(hoursMap)
    .map(([date, hours]) => ({ date, hours }))
    .sort((a, b) => a.date.localeCompare(b.date))

  // Top workers by hours (last 30 days)
  const workerHours: Record<string, number> = {}
  ;(rangeEntries || []).forEach((e) => {
    workerHours[e.user_id] = (workerHours[e.user_id] || 0) + e.hours
  })
  const topWorkers = Object.entries(workerHours)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([userId, hours]) => ({ profile: workerProfiles?.find((p) => p.id === userId) ?? null, hours }))
    .filter((w): w is { profile: NonNullable<typeof w.profile>; hours: number } => w.profile !== null)

  const overview = {
    totalUsers: totalUsers || 0,
    totalHoursThisMonth,
    totalHoursToday,
    activeUsersToday,
    topWorkers,
    hoursPerDay,
  }

  return <ReportsView entries={entries || []} company={company} overview={overview} />
}
