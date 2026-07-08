import Link from "next/link"
import { Building2, Plus, Network, RadioTower, PauseCircle, FlaskConical, Users } from "lucide-react"
import { serviceClient } from "@/lib/control-auth"
import { CompaniesTable } from "@/components/control/companies-table"

export const dynamic = "force-dynamic"

export default async function ControlCompaniesPage() {
  // Service client bypasses RLS so the control plane sees every company/user.
  const db = serviceClient()

  const { data: companies } = await db
    .from("companies")
    .select(
      "id, name, invite_code, primary_color, brand_primary, logo_url, subdomain, status, plan, is_demo, created_at"
    )
    .order("created_at", { ascending: false })

  // Get user counts per company
  const { data: profileCounts } = await db.from("profiles").select("company_id, role")

  const countsByCompany = (profileCounts || []).reduce<Record<string, { admins: number; workers: number }>>((acc, p) => {
    if (!p.company_id) return acc
    if (!acc[p.company_id]) acc[p.company_id] = { admins: 0, workers: 0 }
    if (p.role === "admin") acc[p.company_id].admins++
    else acc[p.company_id].workers++
    return acc
  }, {})
  const rows = companies || []
  const activeCount = rows.filter((c) => c.status !== "suspended").length
  const suspendedCount = rows.filter((c) => c.status === "suspended").length
  const demoCount = rows.filter((c) => c.is_demo).length
  const memberCount = rows.reduce((sum, c) => {
    const ct = countsByCompany[c.id] ?? { admins: 0, workers: 0 }
    return sum + ct.admins + ct.workers
  }, 0)
  const summary = [
    { label: "Live workspaces", value: activeCount, icon: RadioTower, tone: "text-emerald-300" },
    { label: "Suspended", value: suspendedCount, icon: PauseCircle, tone: "text-amber-300" },
    { label: "Demo tenants", value: demoCount, icon: FlaskConical, tone: "text-indigo-300" },
    { label: "Members", value: memberCount, icon: Users, tone: "text-cyan-300" },
  ]

  return (
    <div className="space-y-6">
      <div className="control-hero p-5 sm:p-6">
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(236,72,153,0.1))]" />
        <div className="relative">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-bold text-indigo-100">
            <Network className="h-3.5 w-3.5" />
            Tenant registry
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">Companies</h1>
          <p className="mt-2 text-sm text-slate-400">
            {rows.length} registered {rows.length === 1 ? "company" : "companies"} — new
            companies are added when you provision a deployment
          </p>
        </div>
        <Link
          href="/control/deployments"
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-950 transition-colors hover:bg-indigo-100"
        >
          <Plus className="h-4 w-4" />
          New deployment
        </Link>
        </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {summary.map((item) => (
          <div key={item.label} className="control-surface control-metric rounded-3xl p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-2xl font-black text-white">{item.value}</p>
                <p className="mt-1 text-xs font-medium text-slate-500">{item.label}</p>
              </div>
              <item.icon className={`h-5 w-5 ${item.tone}`} />
            </div>
          </div>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="control-surface rounded-3xl py-16 text-center">
          <Building2 className="mx-auto h-12 w-12 text-slate-700 mb-4" />
          <p className="text-white font-semibold">No companies yet</p>
          <p className="text-slate-400 text-sm mt-2">Provision a deployment to create your first company.</p>
          <Link href="/control/deployments" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 py-2.5 text-sm transition-colors">
            <Plus className="h-4 w-4" />
            New deployment
          </Link>
        </div>
      ) : (
        <CompaniesTable companies={rows} counts={countsByCompany} />
      )}
    </div>
  )
}
