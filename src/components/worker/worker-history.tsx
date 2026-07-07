"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Trash2, Loader2, TrendingUp, Clock, Calendar, History, Trophy } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { formatDate, formatHours } from "@/lib/utils"

interface TimeEntry {
  id: string
  date: string
  hours: number
  description: string | null
  project: string | null
  created_at: string
}

interface WorkerHistoryProps {
  entries: TimeEntry[]
  totalHours: number
  monthlyHours: number
}

export function WorkerHistory({ entries, totalHours, monthlyHours }: WorkerHistoryProps) {
  const router = useRouter()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function handleDelete(id: string) {
    if (!confirm("Delete this entry?")) return
    setDeletingId(id)
    const supabase = createClient()
    await supabase.from("time_entries").delete().eq("id", id)
    setDeletingId(null)
    router.refresh()
  }

  const averageHours = entries.length > 0 ? totalHours / entries.length : 0
  const longestEntry = entries.reduce((max, entry) => Math.max(max, entry.hours), 0)
  const statCards = [
    { label: "Total hours logged", value: formatHours(totalHours), icon: TrendingUp, color: "#6366f1", bg: "rgba(99,102,241,0.1)" },
    { label: "This month",         value: formatHours(monthlyHours), icon: Clock,       color: "#10b981", bg: "rgba(16,185,129,0.1)" },
    { label: "Average entry",      value: formatHours(averageHours), icon: Calendar,    color: "#f59e0b", bg: "rgba(245,158,11,0.1)"  },
    { label: "Longest entry",      value: formatHours(longestEntry), icon: Trophy,    color: "#ec4899", bg: "rgba(236,72,153,0.1)"  },
  ]

  return (
    <div className="space-y-8">
      <div className="app-hero rounded-3xl p-5 sm:p-6">
        <div className="relative z-10 flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl" style={{ background: "color-mix(in oklch, var(--primary) 14%, transparent)", color: "var(--primary)" }}>
            <History className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-black sm:text-4xl" style={{ color: "var(--foreground)", letterSpacing: "-0.04em" }}>My History</h1>
            <p className="mt-2 text-sm" style={{ color: "var(--muted-foreground)" }}>Your personal time log, totals, and recent task notes.</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statCards.map(stat => (
          <div key={stat.label} className="app-surface app-card-hover overflow-hidden rounded-3xl" style={{ borderColor: `color-mix(in oklch, ${stat.color} 20%, var(--border))` }}>
            <div className="h-1" style={{ background: stat.color }} />
            <div className="p-4 sm:p-5">
              <div className="mb-3 inline-flex rounded-2xl p-2.5" style={{ background: stat.bg }}>
                <stat.icon className="h-4 w-4" style={{ color: stat.color }} />
              </div>
              <p className="text-2xl font-black sm:text-3xl" style={{ color: "var(--foreground)" }}>{stat.value}</p>
              <p className="mt-1 text-xs leading-tight" style={{ color: "var(--muted-foreground)" }}>{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Entries */}
      {entries.length === 0 ? (
        <div className="app-surface rounded-3xl py-16 text-center">
          <Clock className="mx-auto h-10 w-10 mb-4" style={{ color: "var(--muted-foreground)" }} />
          <p className="font-semibold" style={{ color: "var(--foreground)" }}>No entries yet</p>
          <p className="text-sm mt-2" style={{ color: "var(--muted-foreground)" }}>Go to Log Hours to record your first entry.</p>
        </div>
      ) : (
        <div className="mobile-card-list sm:hidden">
          {entries.map((entry) => (
            <div key={entry.id} className="app-surface rounded-3xl p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold" style={{ color: "var(--foreground)" }}>{formatDate(entry.date)}</p>
                  <p className="mt-1 text-2xl font-black" style={{ color: "var(--primary)" }}>{formatHours(entry.hours)}</p>
                </div>
                <button
                  onClick={() => handleDelete(entry.id)}
                  disabled={deletingId === entry.id}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition-colors hover:bg-[var(--destructive)]/10 disabled:opacity-50"
                >
                  {deletingId === entry.id
                    ? <Loader2 className="h-4 w-4 animate-spin" style={{ color: "var(--muted-foreground)" }} />
                    : <Trash2 className="h-4 w-4" style={{ color: "var(--destructive)" }} />
                  }
                </button>
              </div>
              {entry.project && (
                <span className="mt-3 inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold" style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}>
                  {entry.project}
                </span>
              )}
              {entry.description && (
                <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--muted-foreground)" }}>{entry.description}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {entries.length > 0 && (
        <div className="app-surface hidden overflow-hidden rounded-3xl sm:block">
          {entries.map((entry, idx) => (
            <div
              key={entry.id}
              className="flex items-start gap-4 px-5 py-4 transition-colors hover:bg-[var(--accent)]"
              style={{ borderBottom: idx < entries.length - 1 ? "1px solid var(--border)" : undefined }}
            >
              {/* Hours badge */}
              <div className="shrink-0 flex h-12 w-12 items-center justify-center rounded-2xl text-xs font-black" style={{ background: "color-mix(in oklch, var(--primary) 12%, transparent)", color: "var(--primary)" }}>
                {formatHours(entry.hours)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>{formatDate(entry.date)}</span>
                  {entry.project && (
                    <span className="rounded-md px-2 py-0.5 text-xs font-medium border" style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}>
                      {entry.project}
                    </span>
                  )}
                </div>
                {entry.description && (
                  <p className="mt-1 text-sm" style={{ color: "var(--muted-foreground)" }}>{entry.description}</p>
                )}
              </div>
              <button
                onClick={() => handleDelete(entry.id)}
                disabled={deletingId === entry.id}
                className="shrink-0 flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-[var(--destructive)]/10 disabled:opacity-50"
              >
                {deletingId === entry.id
                  ? <Loader2 className="h-4 w-4 animate-spin" style={{ color: "var(--muted-foreground)" }} />
                  : <Trash2 className="h-4 w-4" style={{ color: "var(--destructive)" }} />
                }
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
