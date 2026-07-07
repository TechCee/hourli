import { Users as UsersIcon, ShieldCheck, HardHat } from "lucide-react"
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

  const stats = [
    { label: "Total users", value: users.length, color: "text-white" },
    { label: "Admins", value: admins, color: "text-indigo-400" },
    { label: "Workers", value: workers, color: "text-slate-300" },
  ]

  return (
    <div className="space-y-6">
      <div className="control-surface rounded-3xl p-5 sm:p-6">
        <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">Registered users</h1>
        <p className="mt-2 text-sm text-slate-400">Every account across all companies</p>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:max-w-md">
        {stats.map((s) => (
          <div key={s.label} className="control-surface rounded-3xl p-4 text-center">
            <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
            <p className="mt-1 text-xs font-medium text-slate-500">{s.label}</p>
          </div>
        ))}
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
