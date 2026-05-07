"use client"
import { useState, useMemo } from "react"
import { Download, Search, Filter } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { formatDate, formatHours } from "@/lib/utils"
import { exportToPdf, exportToCsv } from "@/lib/export"
import type { Company } from "@/lib/types"

export function ReportsView({ entries, company }: { entries: any[]; company: Company | null }) {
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black" style={{color: "var(--foreground)"}}>Reports</h1>
          <p className="text-sm mt-1" style={{color: "var(--muted-foreground)"}}>
            {filtered.length} entries · {formatHours(totalHours)} total
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExportCsv} disabled={exporting}>
            <Download className="h-4 w-4" />Excel
          </Button>
          <Button size="sm" onClick={handleExportPdf} disabled={exporting}>
            <Download className="h-4 w-4" />PDF
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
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
      <Card>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="py-16 text-center">
              <Filter className="mx-auto h-10 w-10 mb-3" style={{color: "var(--muted-foreground)"}} />
              <p className="font-medium" style={{color: "var(--foreground)"}}>No entries found</p>
              <p className="text-sm mt-1" style={{color: "var(--muted-foreground)"}}>Try adjusting your filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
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
          )}
        </CardContent>
      </Card>
    </div>
  )
}
