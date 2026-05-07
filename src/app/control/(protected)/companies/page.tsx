import Link from "next/link"
import { Building2, Plus, Users } from "lucide-react"
import { createClient } from "@/lib/supabase/server"

export default async function ControlCompaniesPage() {
  const supabase = await createClient()

  const { data: companies } = await supabase
    .from("companies")
    .select("id, name, invite_code, primary_color, created_at")
    .order("created_at", { ascending: false })

  // Get user counts per company
  const { data: profileCounts } = await supabase
    .from("profiles")
    .select("company_id, role")

  const countsByCompany = (profileCounts || []).reduce<Record<string, { admins: number; workers: number }>>((acc, p) => {
    if (!p.company_id) return acc
    if (!acc[p.company_id]) acc[p.company_id] = { admins: 0, workers: 0 }
    if (p.role === "admin") acc[p.company_id].admins++
    else acc[p.company_id].workers++
    return acc
  }, {})

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Companies</h1>
          <p className="mt-1 text-sm text-slate-400">{(companies || []).length} registered companies</p>
        </div>
        <Link
          href="/control/companies/new"
          className="flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 py-2.5 text-sm transition-colors"
        >
          <Plus className="h-4 w-4" />
          New company
        </Link>
      </div>

      {(companies || []).length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 py-16 text-center">
          <Building2 className="mx-auto h-12 w-12 text-slate-700 mb-4" />
          <p className="text-white font-semibold">No companies yet</p>
          <p className="text-slate-400 text-sm mt-2">Create a company and its admin account to get started.</p>
          <Link href="/control/companies/new" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 py-2.5 text-sm transition-colors">
            <Plus className="h-4 w-4" />
            Create first company
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden">
          {/* Desktop table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800">
                  {["Company", "Invite code", "Admins", "Workers", "Created"].map(h => (
                    <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(companies || []).map(company => {
                  const counts = countsByCompany[company.id] || { admins: 0, workers: 0 }
                  return (
                    <tr key={company.id} className="border-b border-slate-800 last:border-0 hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-xl flex items-center justify-center text-white font-black shrink-0" style={{background: company.primary_color}}>
                            {company.name[0].toUpperCase()}
                          </div>
                          <span className="font-semibold text-white">{company.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono font-bold text-indigo-300 bg-indigo-500/10 rounded-lg px-2 py-1">{company.invite_code}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-300">{counts.admins}</td>
                      <td className="px-6 py-4 text-slate-300">{counts.workers}</td>
                      <td className="px-6 py-4 text-slate-500 text-xs">
                        {new Date(company.created_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="sm:hidden divide-y divide-slate-800">
            {(companies || []).map(company => {
              const counts = countsByCompany[company.id] || { admins: 0, workers: 0 }
              return (
                <div key={company.id} className="p-4 flex items-start gap-3">
                  <div className="h-10 w-10 rounded-xl flex items-center justify-center text-white font-black shrink-0" style={{background: company.primary_color}}>
                    {company.name[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white">{company.name}</p>
                    <div className="mt-1 flex flex-wrap gap-2">
                      <span className="font-mono text-xs font-bold text-indigo-300 bg-indigo-500/10 rounded px-1.5 py-0.5">{company.invite_code}</span>
                      <span className="text-xs text-slate-400 flex items-center gap-1"><Users className="h-3 w-3" />{counts.admins + counts.workers}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
