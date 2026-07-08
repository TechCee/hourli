"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Users, Trash2, Loader2 } from "lucide-react"
import { planLabel } from "@/lib/tenancy"

export interface CompanyRow {
  id: string
  name: string
  invite_code: string | null
  primary_color: string | null
  brand_primary: string | null
  logo_url: string | null
  subdomain: string | null
  status: string | null
  plan: string | null
  is_demo: boolean | null
  created_at: string
}

interface Counts {
  admins: number
  workers: number
}

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
}

function StatusPill({ status }: { status: string | null }) {
  if (status === "suspended") {
    return (
      <span className="text-[11px] font-semibold text-amber-400 bg-amber-500/10 rounded-full px-2 py-0.5">
        Suspended
      </span>
    )
  }
  return (
    <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 rounded-full px-2 py-0.5">
      Active
    </span>
  )
}

export function CompaniesTable({
  companies,
  counts,
}: {
  companies: CompanyRow[]
  counts: Record<string, Counts>
}) {
  const router = useRouter()
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function remove(c: CompanyRow) {
    const n = (counts[c.id]?.admins ?? 0) + (counts[c.id]?.workers ?? 0)
    if (
      !window.confirm(
        `Delete ${c.name}? This permanently removes the company and ALL of its data — ${n} member account${n === 1 ? "" : "s"} and every time entry. This cannot be undone.`
      )
    )
      return

    setDeletingId(c.id)
    setError(null)
    try {
      const res = await fetch(`/api/control/companies/${c.id}`, {
        method: "DELETE",
        cache: "no-store",
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? "Delete failed")
        return
      }
      router.refresh()
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-xl border border-red-900/50 bg-red-950/30 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="control-surface overflow-hidden rounded-3xl">
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800">
                {["Company", "Workspace", "Plan", "Members", "Created", ""].map((h) => (
                  <th
                    key={h}
                    className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {companies.map((c) => {
                const ct = counts[c.id] ?? { admins: 0, workers: 0 }
                const color = c.brand_primary ?? c.primary_color ?? "#6366f1"
                return (
                  <tr key={c.id} className="border-b border-slate-800 last:border-0 hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {c.logo_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={c.logo_url} alt="" className="h-9 w-9 rounded-xl object-cover shrink-0 bg-slate-800" />
                        ) : (
                          <div
                            className="h-9 w-9 rounded-xl flex items-center justify-center text-white font-black shrink-0"
                            style={{ background: color }}
                          >
                            {c.name[0]?.toUpperCase() ?? "?"}
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-white">{c.name}</span>
                            {c.is_demo && (
                              <span className="text-[10px] font-bold uppercase text-indigo-300 bg-indigo-500/10 rounded px-1.5 py-0.5">
                                Demo
                              </span>
                            )}
                          </div>
                          {c.invite_code && (
                            <span className="font-mono text-[11px] text-slate-500">code {c.invite_code}</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {c.subdomain ? (
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-slate-300">{c.subdomain}</span>
                          <StatusPill status={c.status} />
                        </div>
                      ) : (
                        <span className="text-xs text-slate-600">— no deployment</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-300 text-xs">{c.subdomain ? planLabel(c.plan) : "—"}</td>
                    <td className="px-6 py-4 text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-slate-500" />
                        {ct.admins + ct.workers}
                        <span className="text-slate-600 text-xs">({ct.admins}a/{ct.workers}w)</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-xs">{fmtDate(c.created_at)}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => remove(c)}
                        disabled={!!deletingId || !!c.is_demo}
                        title={c.is_demo ? "Demo companies cannot be deleted" : "Delete company and all data"}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-red-600/10 text-red-300 hover:bg-red-600/20 text-xs font-semibold px-2.5 py-1.5 transition-colors disabled:opacity-40 disabled:pointer-events-none"
                      >
                        {deletingId === c.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                        Delete
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="divide-y divide-white/10 sm:hidden">
          {companies.map((c) => {
            const ct = counts[c.id] ?? { admins: 0, workers: 0 }
            const color = c.brand_primary ?? c.primary_color ?? "#6366f1"
            return (
              <div key={c.id} className="flex items-start gap-3 p-4">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white font-black shadow-lg shadow-black/20"
                  style={{ background: color }}
                >
                  {c.name[0]?.toUpperCase() ?? "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white">{c.name}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    {c.subdomain ? (
                      <>
                        <span className="font-mono text-[11px] text-slate-400">{c.subdomain}</span>
                        <StatusPill status={c.status} />
                      </>
                    ) : (
                      <span className="text-[11px] text-slate-600">no deployment</span>
                    )}
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {ct.admins + ct.workers}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => remove(c)}
                  disabled={!!deletingId || !!c.is_demo}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-red-600/10 px-2 py-1.5 text-xs font-semibold text-red-300 transition-colors hover:bg-red-600/20 disabled:pointer-events-none disabled:opacity-40"
                >
                  {deletingId === c.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
