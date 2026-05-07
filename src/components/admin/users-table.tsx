"use client"
import { Users } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { formatHours, formatDate } from "@/lib/utils"

interface WorkerWithStats {
  id: string
  full_name: string
  email: string
  avatar_url: string | null
  totalHours: number
  lastEntry: string | null
  entryCount: number
}

export function UsersTable({ workers }: { workers: WorkerWithStats[] }) {
  const maxHours = Math.max(...workers.map(w => w.totalHours), 1)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black" style={{ color: "var(--foreground)", letterSpacing: "-0.03em" }}>Team</h1>
        <p className="text-sm mt-1" style={{ color: "var(--muted-foreground)" }}>
          {workers.length} {workers.length === 1 ? "member" : "members"} in your workspace
        </p>
      </div>

      {workers.length === 0 ? (
        <div className="rounded-2xl border py-16 text-center" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
          <Users className="mx-auto h-10 w-10 mb-4" style={{ color: "var(--muted-foreground)" }} />
          <p className="font-semibold" style={{ color: "var(--foreground)" }}>No team members yet</p>
          <p className="text-sm mt-2" style={{ color: "var(--muted-foreground)" }}>Share your invite code from the dashboard to add workers.</p>
        </div>
      ) : (
        <div className="rounded-2xl border overflow-hidden" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
          {/* Mobile cards */}
          <div className="sm:hidden">
            {workers.map((worker, idx) => {
              const initials = worker.full_name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
              const pct = Math.round((worker.totalHours / maxHours) * 100)
              return (
                <div
                  key={worker.id}
                  className="px-5 py-4"
                  style={{ borderBottom: idx < workers.length - 1 ? "1px solid var(--border)" : undefined }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="text-sm font-bold" style={{ background: "color-mix(in oklch, var(--primary) 18%, transparent)", color: "var(--primary)" }}>
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate" style={{ color: "var(--foreground)" }}>{worker.full_name}</p>
                      <p className="text-xs truncate" style={{ color: "var(--muted-foreground)" }}>{worker.email}</p>
                    </div>
                    <span className="text-sm font-black font-mono" style={{ color: "var(--primary)" }}>{formatHours(worker.totalHours)}</span>
                  </div>
                  <div className="h-1 rounded-full overflow-hidden" style={{ background: "var(--secondary)" }}>
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--primary)" }} />
                  </div>
                  <div className="flex justify-between mt-2">
                    <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>{worker.entryCount} entries</span>
                    {worker.lastEntry && <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>Last: {formatDate(worker.lastEntry)}</span>}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Desktop table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  {["Worker", "Email", "Total Hours", "Entries", "Last Active"].map(h => (
                    <th key={h} className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted-foreground)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {workers.map((worker, idx) => {
                  const initials = worker.full_name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
                  const pct = Math.round((worker.totalHours / maxHours) * 100)
                  return (
                    <tr
                      key={worker.id}
                      className="transition-colors hover:bg-[var(--accent)]"
                      style={{ borderBottom: idx < workers.length - 1 ? "1px solid var(--border)" : undefined }}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarFallback className="text-xs font-bold" style={{ background: "color-mix(in oklch, var(--primary) 18%, transparent)", color: "var(--primary)" }}>
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium" style={{ color: "var(--foreground)" }}>{worker.full_name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs" style={{ color: "var(--muted-foreground)" }}>{worker.email}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-black font-mono" style={{ color: "var(--primary)" }}>{formatHours(worker.totalHours)}</span>
                          <div className="w-20 h-1 rounded-full overflow-hidden" style={{ background: "var(--secondary)" }}>
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--primary)" }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>{worker.entryCount}</span>
                      </td>
                      <td className="px-6 py-4 text-xs" style={{ color: "var(--muted-foreground)" }}>
                        {worker.lastEntry ? formatDate(worker.lastEntry) : "Never"}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
