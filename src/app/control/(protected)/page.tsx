import Link from "next/link"
import {
  Building2,
  Users,
  Clock,
  Activity,
  Rocket,
  ShieldCheck,
  ArrowRight,
  ServerCog,
  Gauge,
  Layers3,
  RadioTower,
} from "lucide-react"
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
  const quickActions = [
    { href: "/control/deployments", label: "Launch deployment", icon: Rocket, tone: "from-indigo-400/20 to-cyan-400/10" },
    { href: "/control/companies", label: "Inspect companies", icon: ServerCog, tone: "from-emerald-400/20 to-indigo-400/10" },
    { href: "/control/users", label: "Review access", icon: ShieldCheck, tone: "from-pink-400/20 to-indigo-400/10" },
  ]
  const recent = recentCompanies || []
  const signalItems = [
    { label: "Control plane", value: "Online", icon: RadioTower, tone: "text-emerald-300" },
    { label: "Workspace base", value: "Ready", icon: Layers3, tone: "text-cyan-300" },
    { label: "Access guard", value: "Locked", icon: ShieldCheck, tone: "text-indigo-300" },
  ]

  return (
    <div className="space-y-8">
      <div className="control-hero p-5 sm:p-7">
        <div className="pointer-events-none absolute right-0 top-0 h-full w-2/5 bg-[linear-gradient(90deg,transparent,rgba(34,211,238,0.12))]" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-indigo-300/0 via-indigo-300/50 to-cyan-300/0" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3 py-1 text-xs font-bold text-indigo-200">
            <Activity className="h-3.5 w-3.5" />
            Live platform
          </div>
          <h1 className="max-w-2xl text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl">Platform mission control</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">Provision tenants, watch adoption, and keep every Hourli workspace operational from one focused cockpit.</p>
        </div>
        <div className="grid gap-2 sm:grid-cols-3 lg:w-[460px]">
          {quickActions.map(action => (
            <Link
              key={action.href}
              href={action.href}
              className={`group rounded-3xl border border-white/10 bg-gradient-to-br ${action.tone} p-4 transition-transform hover:-translate-y-1`}
            >
              <action.icon className="h-5 w-5 text-white" />
              <p className="mt-3 text-sm font-bold text-white">{action.label}</p>
              <ArrowRight className="mt-2 h-4 w-4 text-white/40 transition-transform group-hover:translate-x-1 group-hover:text-white" />
            </Link>
          ))}
        </div>
        </div>
        <div className="relative mt-6 grid gap-3 lg:grid-cols-3">
          {signalItems.map((item) => (
            <div key={item.label} className="rounded-2xl border border-white/10 bg-slate-950/36 px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">{item.label}</p>
                  <p className={`mt-1 text-sm font-black ${item.tone}`}>{item.value}</p>
                </div>
                <item.icon className={`h-5 w-5 ${item.tone}`} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map(stat => (
          <div key={stat.label} className="control-surface control-metric group overflow-hidden rounded-3xl p-5 transition-transform hover:-translate-y-1">
            <div className="pointer-events-none -mx-5 -mt-5 mb-4 h-1 bg-gradient-to-r from-indigo-400 via-cyan-300 to-emerald-300 opacity-70" />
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

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
        <div className="control-surface rounded-3xl p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Pulse</p>
              <h2 className="mt-1 text-lg font-black text-white">Platform rhythm</h2>
            </div>
            <Gauge className="h-5 w-5 text-cyan-300" />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: "Companies per user", value: userCount ? ((companyCount ?? 0) / userCount).toFixed(2) : "0.00" },
              { label: "Entries per user", value: userCount ? Math.round((entryCount ?? 0) / userCount).toLocaleString() : "0" },
              { label: "Recently created", value: recent.length.toLocaleString() },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-white/10 bg-white/[0.035] p-4">
                <p className="text-2xl font-black text-white">{item.value}</p>
                <p className="mt-1 text-xs font-medium text-slate-500">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="control-surface rounded-3xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Queue</p>
              <h2 className="mt-1 text-lg font-black text-white">Latest launches</h2>
            </div>
            <Rocket className="h-5 w-5 text-indigo-300" />
          </div>
          <div className="space-y-2">
            {recent.slice(0, 3).map((company, index) => (
              <div key={company.id} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/28 p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-white text-xs font-black text-slate-950">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-white">{company.name}</p>
                  <p className="font-mono text-[11px] text-slate-500">{company.invite_code}</p>
                </div>
                <span className="h-3 w-3 rounded-full" style={{ background: company.primary_color }} />
              </div>
            ))}
            {recent.length === 0 && <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-400">No launches recorded yet.</p>}
          </div>
        </div>
      </div>

      {/* Recent companies */}
      <div className="control-surface overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
          <h2 className="font-semibold text-white">Recent companies</h2>
          <Link href="/control/companies" className="text-xs text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
            View all →
          </Link>
        </div>
        {recent.length === 0 ? (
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
            {recent.map((company) => (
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
              {recent.map((company) => (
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
