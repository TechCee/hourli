import Link from "next/link"
import { Building2, Users, Clock, Plus, Activity } from "lucide-react"
import { createClient } from "@/lib/supabase/server"

export default async function ControlDashboardPage() {
  const supabase = await createClient()

  const [
    { count: companyCount },
    { count: userCount },
    { count: entryCount },
    { data: recentCompanies },
  ] = await Promise.all([
    supabase.from("companies").select("*", { count: "exact", head: true }),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("time_entries").select("*", { count: "exact", head: true }),
    supabase.from("companies").select("id, name, invite_code, primary_color, created_at").order("created_at", { ascending: false }).limit(5),
  ])

  const stats = [
    { label: "Total companies", value: companyCount ?? 0, icon: Building2, color: "text-indigo-400", bg: "bg-indigo-500/10" },
    { label: "Total users", value: userCount ?? 0, icon: Users, color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { label: "Time entries", value: entryCount ?? 0, icon: Clock, color: "text-amber-400", bg: "bg-amber-500/10" },
  ]

  return (
    <div className="space-y-8">
      <div className="control-surface overflow-hidden rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3 py-1 text-xs font-bold text-indigo-200">
            <Activity className="h-3.5 w-3.5" />
            Live platform
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">Dashboard</h1>
          <p className="mt-2 text-sm text-slate-400">Platform-wide overview of tenants, users, and time activity.</p>
        </div>
        <Link
          href="/control/companies/new"
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-950 transition-colors hover:bg-indigo-100"
        >
          <Plus className="h-4 w-4" />
          New company
        </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map(stat => (
          <div key={stat.label} className="control-surface rounded-3xl p-5 transition-transform hover:-translate-y-0.5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-slate-400">{stat.label}</p>
                <p className="mt-2 text-3xl font-black text-white">{stat.value.toLocaleString()}</p>
              </div>
              <div className={`rounded-xl p-2.5 ${stat.bg}`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent companies */}
      <div className="control-surface overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
          <h2 className="font-semibold text-white">Recent companies</h2>
          <Link href="/control/companies" className="text-xs text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
            View all →
          </Link>
        </div>
        {(recentCompanies || []).length === 0 ? (
          <div className="py-12 text-center">
            <Building2 className="mx-auto mb-3 h-10 w-10 text-slate-700" />
            <p className="text-slate-400 text-sm">No companies yet.</p>
            <Link href="/control/companies/new" className="mt-3 inline-block text-indigo-400 text-sm hover:underline">
              Create your first company →
            </Link>
          </div>
        ) : (
          <>
          <div className="divide-y divide-white/10 sm:hidden">
            {(recentCompanies || []).map((company) => (
              <div key={company.id} className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-sm font-black text-white" style={{background: company.primary_color}}>
                    {company.name[0].toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-white">{company.name}</p>
                    <p className="font-mono text-[11px] text-slate-500">code {company.invite_code}</p>
                  </div>
                  <p className="text-xs text-slate-500">{new Date(company.created_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}</p>
                </div>
              </div>
            ))}
          </div>
          <table className="hidden w-full text-sm sm:table">
            <thead>
              <tr className="border-b border-slate-800">
                {["Company", "Invite code", "Created"].map(h => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(recentCompanies || []).map((company) => (
                <tr key={company.id} className={`border-b border-slate-800 last:border-0 hover:bg-slate-800/50 transition-colors`}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg flex items-center justify-center text-white text-xs font-black shrink-0" style={{background: company.primary_color}}>
                        {company.name[0].toUpperCase()}
                      </div>
                      <span className="font-medium text-white">{company.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-mono text-sm font-bold text-indigo-300 bg-indigo-500/10 rounded-lg px-2 py-1">{company.invite_code}</span>
                  </td>
                  <td className="px-6 py-4 text-slate-400 text-xs">
                    {new Date(company.created_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </>
        )}
      </div>
    </div>
  )
}
