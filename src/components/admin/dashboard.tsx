"use client"
import { useState } from "react"
import { Users, Clock, TrendingUp, Activity, Download, ArrowUpRight } from "lucide-react"
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { formatDate, formatHours } from "@/lib/utils"
import type { Company } from "@/lib/types"
import { exportToPdf, exportToCsv } from "@/lib/export"

interface DashboardStats {
  totalUsers: number
  totalHoursThisMonth: number
  totalHoursToday: number
  activeUsersToday: number
  recentEntries: any[]
  topWorkers: { profile: any; hours: number }[]
  hoursPerDay: { date: string; hours: number }[]
}

interface AdminDashboardProps {
  stats: DashboardStats
  company: Company | null
  companyId: string
}

const statCards = (stats: DashboardStats) => [
  { label: "Team members",      value: stats.totalUsers,                icon: Users,     color: "#6366f1", bg: "rgba(99,102,241,0.1)"  },
  { label: "Hours this month",  value: formatHours(stats.totalHoursThisMonth), icon: TrendingUp, color: "#10b981", bg: "rgba(16,185,129,0.1)" },
  { label: "Hours today",       value: formatHours(stats.totalHoursToday),     icon: Clock,      color: "#f59e0b", bg: "rgba(245,158,11,0.1)"  },
  { label: "Active today",      value: stats.activeUsersToday,          icon: Activity,  color: "#ec4899", bg: "rgba(236,72,153,0.1)"  },
]

export function AdminDashboard({ stats, company, companyId }: AdminDashboardProps) {
  const [exporting, setExporting] = useState(false)

  async function handleExportPdf() { setExporting(true); await exportToPdf(stats, company); setExporting(false) }
  async function handleExportCsv() { setExporting(true); await exportToCsv(stats.recentEntries, company); setExporting(false) }

  const chartData = stats.hoursPerDay.map(d => ({
    date: new Date(d.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }),
    hours: d.hours,
  }))

  const maxHours = Math.max(...stats.topWorkers.map(w => w.hours), 1)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black" style={{ color: "var(--foreground)", letterSpacing: "-0.03em" }}>Dashboard</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--muted-foreground)" }}>
            {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExportCsv}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-medium transition-colors hover:bg-[var(--accent)] disabled:opacity-50"
            style={{ borderColor: "var(--border)", color: "var(--foreground)", background: "var(--card)" }}
          >
            <Download className="h-3.5 w-3.5" />
            CSV
          </button>
          <button
            onClick={handleExportPdf}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium transition-all hover:brightness-110 disabled:opacity-50"
            style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            <Download className="h-3.5 w-3.5" />
            PDF Report
          </button>
        </div>
      </div>

      {/* Invite code */}
      {company?.invite_code && (
        <div className="rounded-2xl border-2 border-dashed p-5 flex flex-col sm:flex-row sm:items-center gap-4"
          style={{ borderColor: "color-mix(in oklch, var(--primary) 35%, transparent)", background: "color-mix(in oklch, var(--primary) 5%, transparent)" }}>
          <div className="flex-1">
            <p className="text-sm font-bold" style={{ color: "var(--foreground)" }}>Share your team invite code</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>Workers use this 6-character code to join your workspace.</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-3xl font-black tracking-[0.25em]" style={{ fontFamily: "var(--font-mono)", color: "var(--primary)" }}>
              {company.invite_code}
            </span>
            <button
              onClick={() => navigator.clipboard.writeText(company.invite_code)}
              className="rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-[var(--accent)]"
              style={{ borderColor: "var(--border)", color: "var(--foreground)", background: "var(--card)" }}
            >
              Copy
            </button>
          </div>
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards(stats).map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border overflow-hidden"
            style={{ borderColor: `color-mix(in oklch, ${stat.color} 25%, var(--border))`, background: "var(--card)" }}
          >
            <div className="h-1" style={{ background: stat.color }} />
            <div className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="rounded-xl p-2" style={{ background: stat.bg }}>
                  <stat.icon className="h-4 w-4" style={{ color: stat.color }} />
                </div>
              </div>
              <p className="text-3xl font-black leading-none" style={{ color: "var(--foreground)" }}>{stat.value}</p>
              <p className="mt-2 text-xs font-medium" style={{ color: "var(--muted-foreground)" }}>{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Chart + top workers */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Chart */}
        <div className="lg:col-span-2 rounded-2xl border p-6" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-sm font-bold" style={{ color: "var(--foreground)" }}>Hours logged</h2>
              <p className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>Last 30 days</p>
            </div>
            <ArrowUpRight className="h-4 w-4" style={{ color: "var(--muted-foreground)" }} />
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -25 }}>
                <defs>
                  <linearGradient id="hoursGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12, boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }}
                  labelStyle={{ color: "var(--foreground)", fontWeight: 700 }}
                  formatter={(val) => [`${val}h`, "Hours"]}
                />
                <Area type="monotone" dataKey="hours" stroke="var(--primary)" strokeWidth={2.5} fill="url(#hoursGradient)" dot={false} activeDot={{ r: 5, fill: "var(--primary)", strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[200px] items-center justify-center">
              <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>No data yet — invite your team to get started.</p>
            </div>
          )}
        </div>

        {/* Top workers */}
        <div className="rounded-2xl border p-6" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
          <h2 className="text-sm font-bold mb-6" style={{ color: "var(--foreground)" }}>Top workers</h2>
          {stats.topWorkers.length === 0 ? (
            <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>No entries yet.</p>
          ) : (
            <div className="space-y-4">
              {stats.topWorkers.map((worker, i) => {
                const initials = worker.profile.full_name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()
                const pct = Math.round((worker.hours / maxHours) * 100)
                return (
                  <div key={worker.profile.id}>
                    <div className="flex items-center gap-3 mb-1.5">
                      <span className="text-xs font-bold w-4 shrink-0" style={{ color: "var(--muted-foreground)" }}>{i + 1}</span>
                      <Avatar className="h-7 w-7 shrink-0">
                        <AvatarFallback className="text-[10px] font-bold" style={{ background: "color-mix(in oklch, var(--primary) 18%, transparent)", color: "var(--primary)" }}>
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <p className="flex-1 text-sm font-medium truncate" style={{ color: "var(--foreground)" }}>{worker.profile.full_name}</p>
                      <span className="text-xs font-mono font-bold" style={{ color: "var(--primary)" }}>{formatHours(worker.hours)}</span>
                    </div>
                    <div className="ml-7 h-1 rounded-full overflow-hidden" style={{ background: "var(--secondary)" }}>
                      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: "var(--primary)" }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent entries */}
      <div className="rounded-2xl border overflow-hidden" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <h2 className="text-sm font-bold" style={{ color: "var(--foreground)" }}>Recent entries</h2>
          <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>{stats.recentEntries.length} entries</p>
        </div>
        {stats.recentEntries.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>No entries yet. Invite your team to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  {["Worker", "Date", "Hours", "Description"].map(h => (
                    <th key={h} className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted-foreground)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.recentEntries.map((entry, idx) => {
                  const initials = entry.profile?.full_name?.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase() || "?"
                  return (
                    <tr
                      key={entry.id}
                      className="transition-colors hover:bg-[var(--accent)]"
                      style={{ borderBottom: idx < stats.recentEntries.length - 1 ? "1px solid var(--border)" : undefined }}
                    >
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-7 w-7">
                            <AvatarFallback className="text-[10px] font-bold" style={{ background: "color-mix(in oklch, var(--primary) 18%, transparent)", color: "var(--primary)" }}>
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium" style={{ color: "var(--foreground)" }}>{entry.profile?.full_name || "Unknown"}</span>
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-xs" style={{ color: "var(--muted-foreground)" }}>{formatDate(entry.date)}</td>
                      <td className="px-6 py-3.5">
                        <span className="inline-flex rounded-lg px-2 py-0.5 text-xs font-bold font-mono" style={{ background: "color-mix(in oklch, var(--primary) 12%, transparent)", color: "var(--primary)" }}>
                          {formatHours(entry.hours)}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 max-w-[220px] truncate text-xs" style={{ color: "var(--muted-foreground)" }}>{entry.description || "—"}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
