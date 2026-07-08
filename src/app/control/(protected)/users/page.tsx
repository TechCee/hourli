import { Users as UsersIcon, ShieldCheck, HardHat, Fingerprint, Building2, CalendarDays } from "lucide-react"
import { serviceClient } from "@/lib/control-auth"

export const dynamic = "force-dynamic"

interface ProfileRow {
  id: string
  full_name: string | null
  email: string | null
  role: string | null
  created_at: string
  company: { name: string | null; subdomain: string | null } | null
}

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
}

function RoleBadge({ role }: { role: string | null }) {
  if (role === "admin") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-2 py-0.5">
        <ShieldCheck className="h-3 w-3" /> Admin
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-300 bg-slate-500/10 border border-slate-500/20 rounded-full px-2 py-0.5">
      <HardHat className="h-3 w-3" /> Worker
    </span>
  )
}

export default async function ControlUsersPage() {
  // Service client bypasses RLS so the control plane sees every user.
  const db = serviceClient()

  const { data } = await db
    .from("profiles")
    .select("id, full_name, email, role, created_at, company:companies(name, subdomain)")
    .order("created_at", { ascending: false })

  const users = (data as ProfileRow[] | null) ?? []
  const admins = users.filter((u) => u.role === "admin").length
  const workers = users.length - admins
  const assigned = users.filter((u) => u.company).length
  const newest = users[0]

  const stats = [
    { label: "Total users", value: users.length, icon: UsersIcon, color: "text-white" },
    { label: "Admins", value: admins, icon: ShieldCheck, color: "text-indigo-300" },
    { label: "Workers", value: workers, icon: HardHat, color: "text-emerald-300" },
    { label: "Assigned", value: assigned, icon: Building2, color: "text-cyan-300" },
  ]

  return (
    <div className="space-y-6">
      <div className="control-hero p-5 sm:p-6">
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(16,185,129,0.12))]" />
        <div className="relative">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-bold text-indigo-100">
          <Fingerprint className="h-3.5 w-3.5" />
          Access registry
        </div>
        <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">Registered users</h1>
        <p className="mt-2 text-sm text-slate-400">Every account across all companies</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="control-surface control-metric rounded-3xl p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
                <p className="mt-1 text-xs font-medium text-slate-500">{s.label}</p>
              </div>
              <s.icon className={`h-5 w-5 ${s.color}`} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="control-surface rounded-3xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Role mix</p>
              <h2 className="mt-1 text-lg font-black text-white">Access balance</h2>
            </div>
            <ShieldCheck className="h-5 w-5 text-indigo-300" />
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,#818cf8,#34d399)]"
              style={{ width: `${users.length ? Math.max(8, (admins / users.length) * 100) : 0}%` }}
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-400">
            <span><span className="font-bold text-indigo-300">{admins}</span> admin accounts</span>
            <span><span className="font-bold text-emerald-300">{workers}</span> worker accounts</span>
            <span><span className="font-bold text-cyan-300">{assigned}</span> attached to companies</span>
          </div>
        </div>

        <div className="control-surface rounded-3xl p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05]">
              <CalendarDays className="h-5 w-5 text-cyan-300" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Newest account</p>
              <p className="truncate text-sm font-black text-white">{newest?.full_name || newest?.email || "No users yet"}</p>
            </div>
          </div>
          {newest && <p className="mt-4 text-xs text-slate-500">Joined {fmtDate(newest.created_at)}</p>}
        </div>
      </div>

      {users.length === 0 ? (
        <div className="control-surface rounded-3xl py-16 text-center">
          <UsersIcon className="mx-auto h-12 w-12 text-slate-700 mb-4" />
          <p className="text-white font-semibold">No users yet</p>
          <p className="text-slate-400 text-sm mt-2">Users appear here once they accept an invite or register.</p>
        </div>
      ) : (
        <div className="control-surface overflow-hidden rounded-3xl">
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800">
                  {["User", "Role", "Company", "Joined"].map((h) => (
                    <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-slate-800 last:border-0 hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-white">{u.full_name || "—"}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-6 py-4"><RoleBadge role={u.role} /></td>
                    <td className="px-6 py-4">
                      {u.company ? (
                        <div>
                          <p className="text-slate-200">{u.company.name}</p>
                          {u.company.subdomain && (
                            <p className="font-mono text-[11px] text-slate-500">{u.company.subdomain}</p>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-600">— unassigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-xs">{fmtDate(u.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="sm:hidden divide-y divide-slate-800">
            {users.map((u) => (
              <div key={u.id} className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-white truncate">{u.full_name || u.email}</p>
                  <RoleBadge role={u.role} />
                </div>
                <p className="text-xs text-slate-500 truncate">{u.email}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {u.company?.name ?? "Unassigned"}
                  {u.company?.subdomain ? ` · ${u.company.subdomain}` : ""}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
