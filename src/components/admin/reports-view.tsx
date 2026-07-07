"use client"
import { useState, useMemo } from "react"
import { Download, Search, Filter, Users, Clock, TrendingUp, Activity, BarChart3 } from "lucide-react"
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { formatDate, formatHours } from "@/lib/utils"
import { exportToPdf, exportToCsv } from "@/lib/export"
import type { Company, Profile, TimeEntry } from "@/lib/types"

type EntryWithProfile = TimeEntry & { profile?: Pick<Profile, "id" | "full_name" | "email" | "avatar_url"> | null }

interface Overview {
  totalUsers: number
  totalHoursThisMonth: number
  totalHoursToday: number
  activeUsersToday: number
  topWorkers: { profile: Pick<Profile, "id" | "full_name" | "email" | "avatar_url"> | null; hours: number }[]
  hoursPerDay: { date: string; hours: number }[]
}

export function ReportsView({
  entries,
  company,
  overview,
}: {
  entries: EntryWithProfile[]
  company: Company | null
  overview?: Overview
}) {
  const [search, setSearch] = useState("")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [exporting, setExporting] = useState(false)

  const filtered = useMemo(() => {
    return entries.filter(e => {
      const name = e.profile?.full_name?.toLowerCase() || ""
      const desc = e.description?.toLowerCase() || ""
      const matchSearch = !search || name.includes(search.toLowerCase()) || desc.includes(search.toLowerCase())
      const matchFrom = !dateFrom || e.date >= dateFrom
      const matchTo = !dateTo || e.date <= dateTo
      return matchSearch && matchFrom && matchTo
    })
  }, [entries, search, dateFrom, dateTo])

  const totalHours = filtered.reduce((s, e) => s + e.hours, 0)
  const activeWorkers = new Set(filtered.map(e => e.user_id)).size
  const averageEntryHours = filtered.length > 0 ? totalHours / filtered.length : 0
  const busiestDay = useMemo(() => {
    const totals = filtered.reduce<Record<string, number>>((acc, entry) => {
      acc[entry.date] = (acc[entry.date] || 0) + entry.hours
      return acc
    }, {})
    const [date, hours] = Object.entries(totals).sort(([, a], [, b]) => b - a)[0] ?? []
    return date && hours ? { date, hours } : null
  }, [filtered])

  const statCards = overview
    ? [
        { label: "Team members", value: overview.totalUsers, icon: Users, color: "#6366f1", bg: "rgba(99,102,241,0.1)" },
        { label: "Hours this month", value: formatHours(overview.totalHoursThisMonth), icon: TrendingUp, color: "#10b981", bg: "rgba(16,185,129,0.1)" },
        { label: "Hours today", value: formatHours(overview.totalHoursToday), icon: Clock, color: "#f59e0b", bg: "rgba(245,158,11,0.1)" },
        { label: "Active today", value: overview.activeUsersToday, icon: Activity, color: "#ec4899", bg: "rgba(236,72,153,0.1)" },
      ]
    : []
  const chartData = (overview?.hoursPerDay || []).map((d) => ({
    date: new Date(d.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }),
    hours: d.hours,
  }))
  const maxWorkerHours = Math.max(...(overview?.topWorkers || []).map((w) => w.hours), 1)

  async function handleExportPdf() {
    setExporting(true)
    const stats = {
      totalUsers: new Set(filtered.map(e => e.user_id)).size,
      totalHoursThisMonth: totalHours,
      totalHoursToday: 0,
      activeUsersToday: 0,
      recentEntries: filtered,
      topWorkers: [],
      hoursPerDay: [],
    }
    await exportToPdf(stats, company)
    setExporting(false)
  }

  async function handleExportCsv() {
    setExporting(true)
    await exportToCsv(filtered, company)
    setExporting(false)
  }

  return (
    <div className="space-y-6">
      <div className="app-hero rounded-3xl p-5 sm:p-6">
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl" style={{ background: "color-mix(in oklch, var(--primary) 14%, transparent)", color: "var(--primary)" }}>
              <BarChart3 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-3xl font-black sm:text-4xl" style={{color: "var(--foreground)", letterSpacing: "-0.04em"}}>Reports</h1>
              <p className="mt-2 text-sm" style={{color: "var(--muted-foreground)"}}>
                {filtered.length} entries · {formatHours(totalHours)} total
              </p>
            </div>
          </div>
          <div className="flex w-full gap-2 sm:w-auto">
            <Button className="flex-1 sm:flex-none" variant="outline" size="sm" onClick={handleExportCsv} disabled={exporting}>
              <Download className="h-4 w-4" />Excel
            </Button>
            <Button className="flex-1 sm:flex-none" size="sm" onClick={handleExportPdf} disabled={exporting}>
              <Download className="h-4 w-4" />PDF
            </Button>
          </div>
        </div>
      </div>

      {/* Overview (moved from the former admin dashboard) */}
      {overview && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {statCards.map((c) => (
              <Card key={c.label} className="app-card-hover overflow-hidden rounded-3xl">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium" style={{ color: "var(--muted-foreground)" }}>{c.label}</p>
                      <p className="mt-2 text-2xl font-black sm:text-3xl" style={{ color: "var(--foreground)" }}>{c.value}</p>
                    </div>
                    <div className="rounded-xl p-2.5" style={{ background: c.bg }}>
                      <c.icon className="h-5 w-5" style={{ color: c.color }} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: "Filtered workers", value: activeWorkers.toLocaleString(), detail: "People represented in this view" },
              { label: "Average entry", value: formatHours(averageEntryHours), detail: "Mean time per submitted log" },
              { label: "Busiest day", value: busiestDay ? formatHours(busiestDay.hours) : "—", detail: busiestDay ? formatDate(busiestDay.date) : "No filtered activity" },
            ].map(item => (
              <div key={item.label} className="app-surface app-card-hover rounded-3xl p-4">
                <p className="text-xs font-semibold" style={{ color: "var(--muted-foreground)" }}>{item.label}</p>
                <p className="mt-2 text-2xl font-black" style={{ color: "var(--foreground)" }}>{item.value}</p>
                <p className="mt-1 text-xs" style={{ color: "var(--muted-foreground)" }}>{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {/* Hours over the last 30 days */}
            <Card className="rounded-3xl lg:col-span-2">
              <CardContent className="p-4">
                <p className="mb-4 text-sm font-semibold" style={{ color: "var(--foreground)" }}>Hours logged · last 30 days</p>
                {chartData.length === 0 ? (
                  <div className="flex h-[220px] items-center justify-center text-sm" style={{ color: "var(--muted-foreground)" }}>
                    No hours logged yet
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="reportsHours" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} />
                          <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                      <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} width={40} />
                      <Tooltip
                        contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }}
                        labelStyle={{ color: "var(--foreground)" }}
                      />
                      <Area type="monotone" dataKey="hours" stroke="var(--primary)" strokeWidth={2} fill="url(#reportsHours)" />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* Top workers */}
            <Card className="rounded-3xl">
              <CardContent className="p-4">
                <p className="mb-4 text-sm font-semibold" style={{ color: "var(--foreground)" }}>Top workers · last 30 days</p>
                {overview.topWorkers.length === 0 ? (
                  <div className="flex h-[220px] items-center justify-center text-sm" style={{ color: "var(--muted-foreground)" }}>
                    No activity yet
                  </div>
                ) : (
                  <div className="space-y-3">
                    {overview.topWorkers.map((w) => {
                      const initials = w.profile?.full_name?.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase() || "?"
                      return (
                        <div key={w.profile?.id} className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2">
                              <Avatar className="h-6 w-6 shrink-0">
                                <AvatarFallback className="text-[10px] font-bold" style={{ background: "color-mix(in oklch, var(--primary) 15%, transparent)", color: "var(--primary)" }}>
                                  {initials}
                                </AvatarFallback>
                              </Avatar>
                              <span className="truncate text-xs font-medium" style={{ color: "var(--foreground)" }}>{w.profile?.full_name}</span>
                            </div>
                            <Badge variant="secondary" className="shrink-0 font-mono text-[10px]">{formatHours(w.hours)}</Badge>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ background: "var(--muted)" }}>
                            <div className="h-full rounded-full" style={{ width: `${(w.hours / maxWorkerHours) * 100}%`, background: "var(--primary)" }} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* Filters */}
      <Card className="rounded-3xl">
        <CardContent className="p-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="relative sm:col-span-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{color: "var(--muted-foreground)"}} />
              <Input placeholder="Search worker or description..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs shrink-0" style={{color: "var(--muted-foreground)"}}>From</label>
              <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="text-sm" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs shrink-0" style={{color: "var(--muted-foreground)"}}>To</label>
              <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="text-sm" />
            </div>
          </div>
          {(search || dateFrom || dateTo) && (
            <button className="mt-3 text-xs font-medium" style={{color: "var(--primary)"}} onClick={() => { setSearch(""); setDateFrom(""); setDateTo("") }}>
              Clear filters
            </button>
          )}
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="rounded-3xl">
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="py-16 text-center">
              <Filter className="mx-auto h-10 w-10 mb-3" style={{color: "var(--muted-foreground)"}} />
              <p className="font-medium" style={{color: "var(--foreground)"}}>No entries found</p>
              <p className="text-sm mt-1" style={{color: "var(--muted-foreground)"}}>Try adjusting your filters</p>
            </div>
          ) : (
            <>
            <div className="mobile-card-list p-3 sm:hidden">
              {filtered.map(entry => {
                const initials = entry.profile?.full_name?.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase() || "?"
                return (
                  <div key={entry.id} className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar className="h-10 w-10 shrink-0">
                          <AvatarFallback className="text-xs font-bold" style={{background: "color-mix(in oklch, var(--primary) 15%, transparent)", color: "var(--primary)"}}>
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold" style={{color: "var(--foreground)"}}>{entry.profile?.full_name || "Unknown"}</p>
                          <p className="text-xs" style={{color: "var(--muted-foreground)"}}>{formatDate(entry.date)}</p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="shrink-0 font-mono text-xs">{formatHours(entry.hours)}</Badge>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {entry.project && <span className="rounded-full border px-2.5 py-1 text-xs font-semibold" style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}>{entry.project}</span>}
                    </div>
                    {entry.description && <p className="mt-3 text-sm leading-relaxed" style={{color: "var(--muted-foreground)"}}>{entry.description}</p>}
                  </div>
                )
              })}
            </div>
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b" style={{borderColor: "var(--border)", background: "var(--muted)"}}>
                    {["Worker", "Date", "Hours", "Project", "Description"].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold" style={{color: "var(--muted-foreground)"}}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(entry => {
                    const initials = entry.profile?.full_name?.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase() || "?"
                    return (
                      <tr key={entry.id} className="border-b last:border-0 hover:bg-[var(--muted)]/50 transition-colors" style={{borderColor: "var(--border)"}}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Avatar className="h-7 w-7 shrink-0">
                              <AvatarFallback className="text-[10px] font-bold" style={{background: "color-mix(in oklch, var(--primary) 15%, transparent)", color: "var(--primary)"}}>
                                {initials}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="font-medium text-xs truncate" style={{color: "var(--foreground)"}}>{entry.profile?.full_name || "Unknown"}</p>
                              <p className="text-[10px] truncate" style={{color: "var(--muted-foreground)"}}>{entry.profile?.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs whitespace-nowrap" style={{color: "var(--muted-foreground)"}}>{formatDate(entry.date)}</td>
                        <td className="px-4 py-3">
                          <Badge variant="secondary" className="font-mono text-xs">{formatHours(entry.hours)}</Badge>
                        </td>
                        <td className="px-4 py-3 text-xs" style={{color: "var(--muted-foreground)"}}>{entry.project || "—"}</td>
                        <td className="px-4 py-3 text-xs max-w-[220px] truncate" style={{color: "var(--muted-foreground)"}}>{entry.description || "—"}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
