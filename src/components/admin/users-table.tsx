"use client"
import { Users, UserRoundCheck, Activity } from "lucide-react"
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
  const activeWorkers = workers.filter(w => w.lastEntry).length
  const totalLogged = workers.reduce((sum, worker) => sum + worker.totalHours, 0)

  return (
    <div className="space-y-8">
      <div className="app-hero rounded-3xl p-5 sm:p-6">
        <div className="relative z-10 flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl" style={{ background: "color-mix(in oklch, var(--primary) 14%, transparent)", color: "var(--primary)" }}>
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-black sm:text-4xl" style={{ color: "var(--foreground)", letterSpacing: "-0.04em" }}>Team</h1>
            <p className="mt-2 text-sm" style={{ color: "var(--muted-foreground)" }}>
              {workers.length} {workers.length === 1 ? "member" : "members"} in your workspace
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: "Workers", value: workers.length, icon: Users },
          { label: "With activity", value: activeWorkers, icon: UserRoundCheck },
          { label: "Total logged", value: formatHours(totalLogged), icon: Activity },
        ].map(stat => (
          <div key={stat.label} className="app-surface app-card-hover rounded-3xl p-4">
            <stat.icon className="mb-3 h-5 w-5" style={{ color: "var(--primary)" }} />
            <p className="text-2xl font-black" style={{ color: "var(--foreground)" }}>{stat.value}</p>
            <p className="mt-1 text-xs font-medium" style={{ color: "var(--muted-foreground)" }}>{stat.label}</p>
          </div>
        ))}
      </div>

      {workers.length === 0 ? (
        <div className="app-surface rounded-3xl py-16 text-center">
          <Users className="mx-auto h-10 w-10 mb-4" style={{ color: "var(--muted-foreground)" }} />
          <p className="font-semibold" style={{ color: "var(--foreground)" }}>No team members yet</p>
          <p className="text-sm mt-2" style={{ color: "var(--muted-foreground)" }}>Share your invite code from the dashboard to add workers.</p>
        </div>
      ) : (
        <div className="app-surface overflow-hidden rounded-3xl">
          {/* Mobile cards */}
          <div className="sm:hidden">
            {workers.map((worker) => {
              const initials = worker.full_name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
              const pct = Math.round((worker.totalHours / maxHours) * 100)
              return (
                <div
                  key={worker.id}
                  className="m-3 rounded-2xl border p-4"
                  style={{ borderColor: "var(--border)", background: "var(--card)" }}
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
