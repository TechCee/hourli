import Link from "next/link"
import { Building2, Plus } from "lucide-react"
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

  return (
    <div className="space-y-6">
      <div className="control-surface rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">Companies</h1>
          <p className="mt-2 text-sm text-slate-400">
            {(companies || []).length} registered {(companies || []).length === 1 ? "company" : "companies"} — new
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

      {(companies || []).length === 0 ? (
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
        <CompaniesTable companies={companies || []} counts={countsByCompany} />
      )}
    </div>
  )
}
