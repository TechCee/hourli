"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Check, Eye, EyeOff, Building2, ShieldCheck, Copy } from "lucide-react"

const PRESET_COLORS = [
  "#6366f1", "#8b5cf6", "#ec4899", "#ef4444",
  "#f59e0b", "#10b981", "#06b6d4", "#3b82f6",
  "#1e293b", "#64748b",
]

interface Result {
  company: { name: string; inviteCode: string }
  admin: { email: string; fullName: string }
}

export function CreateCompanyForm() {
  const router = useRouter()
  const [companyName, setCompanyName] = useState("")
  const [primaryColor, setPrimaryColor] = useState("#6366f1")
  const [adminFullName, setAdminFullName] = useState("")
  const [adminEmail, setAdminEmail] = useState("")
  const [adminPassword, setAdminPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [result, setResult] = useState<Result | null>(null)
  const [copiedField, setCopiedField] = useState<string | null>(null)

  function copyField(value: string, field: string) {
    navigator.clipboard.writeText(value)
    setCopiedField(field)
    setTimeout(() => setCopiedField(null), 2000)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const res = await fetch("/api/control/create-company", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ companyName, primaryColor, adminFullName, adminEmail, adminPassword }),
    })

    const data = await res.json()

    if (!res.ok) {
      setError(data.error || "Something went wrong. Please try again.")
      setLoading(false)
      return
    }

    setResult(data)
    setLoading(false)
  }

  if (result) {
    return (
      <div className="rounded-2xl border border-emerald-800/50 bg-emerald-950/30 p-6 space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <Check className="h-5 w-5 text-emerald-400" />
          </div>
          <div>
            <p className="font-bold text-white">Company created successfully!</p>
            <p className="text-sm text-slate-400">Share these credentials with the admin.</p>
          </div>
        </div>

        <div className="space-y-3">
          {[
            { label: "Company name", value: result.company.name, field: "name" },
            { label: "Invite code", value: result.company.inviteCode, field: "code", mono: true },
            { label: "Admin name", value: result.admin.fullName, field: "adminName" },
            { label: "Admin email", value: result.admin.email, field: "email" },
            { label: "Admin password", value: adminPassword, field: "password", sensitive: true },
          ].map(item => (
            <div key={item.field} className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-500 mb-0.5">{item.label}</p>
                <p className={`text-sm font-semibold text-white truncate ${item.mono ? "font-mono tracking-widest text-indigo-300" : ""}`}>
                  {item.sensitive ? "••••••••" : item.value}
                </p>
              </div>
              <button
                onClick={() => copyField(item.value, item.field)}
                className="shrink-0 text-slate-500 hover:text-white transition-colors"
              >
                {copiedField === item.field ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-amber-800/50 bg-amber-950/20 p-4">
          <p className="text-xs text-amber-400 font-medium">⚠ Save these credentials now</p>
          <p className="text-xs text-slate-400 mt-1">The password cannot be retrieved after this screen. The admin should change it after first login.</p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => { setResult(null); setCompanyName(""); setAdminFullName(""); setAdminEmail(""); setAdminPassword("") }}
            className="flex-1 rounded-xl border border-slate-700 bg-transparent hover:bg-slate-800 text-slate-300 font-semibold py-2.5 text-sm transition-colors"
          >
            Create another
          </button>
          <button
            onClick={() => router.push("/control/companies")}
            className="flex-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 text-sm transition-colors"
          >
            View all companies
          </button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Company details */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Building2 className="h-4 w-4 text-slate-400" />
          <h2 className="font-semibold text-white text-sm">Company details</h2>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-300">Company name</label>
          <input
            type="text"
            placeholder="Acme Corp"
            value={companyName}
            onChange={e => setCompanyName(e.target.value)}
            required
            className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300">Brand colour</label>
          <div className="flex flex-wrap gap-2">
            {PRESET_COLORS.map(color => (
              <button
                key={color}
                type="button"
                onClick={() => setPrimaryColor(color)}
                className="h-7 w-7 rounded-full border-2 transition-all hover:scale-110"
                style={{
                  background: color,
                  borderColor: primaryColor === color ? "white" : "transparent",
                  boxShadow: primaryColor === color ? `0 0 0 3px #0f172a, 0 0 0 5px ${color}` : "none",
                }}
              />
            ))}
            <div className="flex items-center gap-2">
              <input type="color" value={primaryColor} onChange={e => setPrimaryColor(e.target.value)} className="h-7 w-7 rounded-full border-0 cursor-pointer bg-transparent" />
              <span className="text-xs font-mono text-slate-500">{primaryColor}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Admin account */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck className="h-4 w-4 text-slate-400" />
          <h2 className="font-semibold text-white text-sm">Admin account</h2>
          <p className="text-xs text-slate-500 ml-auto">This person will manage the company</p>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-300">Admin full name</label>
          <input
            type="text"
            placeholder="Jane Smith"
            value={adminFullName}
            onChange={e => setAdminFullName(e.target.value)}
            required
            className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-300">Admin email</label>
          <input
            type="email"
            placeholder="jane@acmecorp.com"
            value={adminEmail}
            onChange={e => setAdminEmail(e.target.value)}
            required
            className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-300">Temporary password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Min 8 characters"
              value={adminPassword}
              onChange={e => setAdminPassword(e.target.value)}
              required
              minLength={8}
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all pr-10"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <p className="text-xs text-slate-500">Share this with the admin — they should update it after first login.</p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-900/50 bg-red-950/30 p-4">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold h-12 transition-colors disabled:opacity-50 disabled:pointer-events-none"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {loading ? "Creating..." : "Create company & admin"}
      </button>
    </form>
  )
}
