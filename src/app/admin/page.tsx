import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AdminDashboard } from "@/components/admin/dashboard"

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("*, company:companies(*)")
    .eq("id", user.id)
    .single()

  if (!profile?.company_id) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <p className="text-muted-foreground">No company found. Please contact support.</p>
    </div>
  )

  const companyId = profile.company_id
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()

  const [
    { count: totalUsers },
    { data: monthlyEntries },
    { data: todayEntries },
    { data: recentEntries },
    { data: allEntries },
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("company_id", companyId).eq("role", "worker"),
    supabase.from("time_entries").select("hours").eq("company_id", companyId).gte("date", startOfMonth.split("T")[0]),
    supabase.from("time_entries").select("user_id, hours").eq("company_id", companyId).eq("date", today.split("T")[0]),
    supabase.from("time_entries").select("*, profile:profiles(full_name, email, avatar_url)").eq("company_id", companyId).order("created_at", { ascending: false }).limit(10),
    supabase.from("time_entries").select("date, hours, user_id").eq("company_id", companyId).gte("date", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]).order("date"),
  ])

  const totalHoursThisMonth = (monthlyEntries || []).reduce((s, e) => s + e.hours, 0)
  const totalHoursToday = (todayEntries || []).reduce((s, e) => s + e.hours, 0)
  const activeUsersToday = new Set((todayEntries || []).map(e => e.user_id)).size

  // Hours per day (last 30 days)
  const hoursMap: Record<string, number> = {}
  ;(allEntries || []).forEach(e => {
    hoursMap[e.date] = (hoursMap[e.date] || 0) + e.hours
  })
  const hoursPerDay = Object.entries(hoursMap).map(([date, hours]) => ({ date, hours })).sort((a, b) => a.date.localeCompare(b.date))

  // Top workers
  const workerHours: Record<string, number> = {}
  ;(allEntries || []).forEach(e => {
    workerHours[e.user_id] = (workerHours[e.user_id] || 0) + e.hours
  })

  const { data: workerProfiles } = await supabase
    .from("profiles")
    .select("id, full_name, email, avatar_url")
    .eq("company_id", companyId)
    .eq("role", "worker")

  const topWorkers = Object.entries(workerHours)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([userId, hours]) => ({
      profile: workerProfiles?.find(p => p.id === userId),
      hours,
    }))
    .filter(w => w.profile)

  const stats = {
    totalUsers: totalUsers || 0,
    totalHoursThisMonth,
    totalHoursToday,
    activeUsersToday,
    recentEntries: recentEntries || [],
    topWorkers,
    hoursPerDay,
  }

  return <AdminDashboard stats={stats} company={profile.company} companyId={companyId} />
}
