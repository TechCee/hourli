"use client"
import { Suspense, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Eye, EyeOff, Loader2, ShieldCheck, ArrowRight, LockKeyhole, ServerCog, Activity, Building2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { HourliLogo } from "@/components/hourli-logo"

export default function ControlLoginPage() {
  return (
    <Suspense fallback={null}>
      <ControlLoginForm />
    </Suspense>
  )
}

function ControlLoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [resetLoading, setResetLoading] = useState(false)
  const [resetMessage, setResetMessage] = useState("")
  const [error, setError] = useState(
    searchParams.get("denied") ? "Access denied. This portal is restricted." : ""
  )

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const supabase = createClient()
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })

    if (signInError) {
      setError("Invalid credentials.")
      setLoading(false)
      return
    }

    // Ask the server whether this account is a platform admin (covers
    // ADMIN_EMAILS, superadmins and platform_admins).
    const res = await fetch("/api/control/whoami", { cache: "no-store" })
    const { admin } = await res.json()

    if (!admin) {
      await supabase.auth.signOut()
      setError("Access denied. This portal is restricted.")
      setLoading(false)
      return
    }

    router.push("/control")
    router.refresh()
  }

  async function handlePasswordReset() {
    setError("")
    setResetMessage("")

    if (!email) {
      setError("Enter your Control Centre email first, then request a reset link.")
      return
    }

    setResetLoading(true)
    const supabase = createClient()
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/control/reset-password`,
    })

    if (resetError) {
      setError(resetError.message || "Could not send reset email.")
      setResetLoading(false)
      return
    }

    setResetMessage("If this email belongs to a Control Centre administrator, a reset link has been sent.")
    setResetLoading(false)
  }

  return (
    <div className="flex min-h-screen bg-slate-950">
      <div className="relative hidden w-[460px] shrink-0 flex-col overflow-hidden lg:flex"
        style={{ background: "linear-gradient(160deg, #050816 0%, #0f172a 54%, #111827 100%)" }}>
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-28 -top-28 h-[420px] w-[420px] rounded-full bg-indigo-500/20 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-[320px] w-[320px] rounded-full bg-cyan-500/10 blur-3xl" />
          <div className="absolute left-10 top-32 h-px w-72 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        </div>

        <div className="relative z-10 flex h-full flex-col p-10">
          <HourliLogo size="md" light />

          <div className="flex flex-1 flex-col justify-center">
            <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3 py-1 text-xs font-bold text-indigo-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              Restricted operations
            </div>
            <h1 className="text-4xl font-black leading-tight text-white" style={{ letterSpacing: "-0.045em" }}>
              Control every workspace from one command centre.
            </h1>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-400">
              Provision tenants, monitor platform access, and manage deployments without entering a customer workspace.
            </p>

            <div className="mt-10 grid gap-3">
              {[
                { label: "Tenant provisioning", icon: Building2 },
                { label: "Deployment operations", icon: ServerCog },
                { label: "Platform access checks", icon: Activity },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-slate-300">
                  <item.icon className="h-4 w-4 text-indigo-300" />
                  {item.label}
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-slate-600">hourli control panel · restricted</p>
        </div>
      </div>

      <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-5 py-10 sm:px-6">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_10%,rgba(99,102,241,0.18),transparent_30%),linear-gradient(135deg,#020617,#0f172a_58%,#111827)]" />

        <div className="relative z-10 mb-8 lg:hidden">
          <Link href="/">
            <HourliLogo size="lg" light />
          </Link>
        </div>

        <div className="relative z-10 w-full max-w-md">
          <div className="mb-8">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-400/10 shadow-xl shadow-indigo-950/40">
              <LockKeyhole className="h-7 w-7 text-indigo-300" />
            </div>
            <h1 className="text-3xl font-black text-white" style={{ letterSpacing: "-0.04em" }}>Control Panel</h1>
            <p className="mt-2 text-sm text-slate-400">Sign in with an authorised platform administrator account.</p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 shadow-2xl shadow-black/30 backdrop-blur-2xl sm:p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-semibold text-slate-300">Email</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="w-full rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none transition-all placeholder:text-slate-600 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="password" className="text-sm font-semibold text-slate-300">Password</label>
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  disabled={resetLoading}
                  className="text-xs font-semibold text-indigo-300 transition-colors hover:text-indigo-200 disabled:pointer-events-none disabled:opacity-50"
                >
                  {resetLoading ? "Sending…" : "Forgot password?"}
                </button>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 pr-11 text-sm text-white outline-none transition-all placeholder:text-slate-600 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-red-950/50 border border-red-900/50 p-3">
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}
            {resetMessage && (
              <div className="rounded-lg border border-emerald-800/50 bg-emerald-950/30 p-3">
                <p className="text-sm text-emerald-300">{resetMessage}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white text-sm font-bold text-slate-950 transition-all hover:bg-indigo-100 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              Sign in to Control Panel
            </button>
            </form>

        </div>
      </div>
    </div>
    </div>
  )
}
