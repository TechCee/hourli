"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { EmailOtpType } from "@supabase/supabase-js"
import { ArrowRight, Eye, EyeOff, KeyRound, Loader2, Mail, ShieldAlert, ShieldCheck } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { HourliLogo } from "@/components/hourli-logo"

type Phase = "checking" | "request" | "ready" | "expired"

export default function ControlResetPasswordPage() {
  const router = useRouter()
  const ran = useRef(false)
  const [phase, setPhase] = useState<Phase>("checking")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    if (ran.current) return
    ran.current = true

    ;(async () => {
      const supabase = createClient()
      try {
        const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""))
        if (hash.get("error")) {
          setPhase("expired")
          return
        }

        const query = new URLSearchParams(window.location.search)
        const accessToken = hash.get("access_token")
        const refreshToken = hash.get("refresh_token")
        const tokenHash = query.get("token_hash")
        const type = query.get("type")

        if (accessToken && refreshToken) {
          const { error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          })
          if (sessionError) {
            setPhase("expired")
            return
          }
        } else if (tokenHash && type) {
          const { error: verifyError } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: type as EmailOtpType,
          })
          if (verifyError) {
            setPhase("expired")
            return
          }
        } else {
          const { data: { user } } = await supabase.auth.getUser()
          setEmail(user?.email ?? "")
          setPhase(user ? "ready" : "request")
          return
        }

        window.history.replaceState({}, "", window.location.pathname)

        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          setPhase("expired")
          return
        }
        setEmail(user.email ?? "")
        setPhase("ready")
      } catch {
        setPhase("expired")
      }
    })()
  }, [])

  async function sendReset(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setMessage("")
    setLoading(true)

    const supabase = createClient()
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/control/reset-password`,
    })

    if (resetError) {
      setError(resetError.message || "Could not send reset email.")
      setLoading(false)
      return
    }

    setMessage("If this email belongs to a Control Centre administrator, a reset link has been sent.")
    setLoading(false)
  }

  async function updatePassword(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setMessage("")

    if (password.length < 8) {
      setError("Password must be at least 8 characters.")
      return
    }
    if (password !== confirm) {
      setError("Passwords do not match.")
      return
    }

    setLoading(true)
    const supabase = createClient()
    const { error: updateError } = await supabase.auth.updateUser({ password })
    if (updateError) {
      setError(updateError.message || "Could not update your password.")
      setLoading(false)
      return
    }

    const res = await fetch("/api/control/whoami", { cache: "no-store" })
    const { admin } = await res.json()
    if (!admin) {
      await supabase.auth.signOut()
      router.push("/control/login?denied=1")
      router.refresh()
      return
    }

    router.push("/control")
    router.refresh()
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-5 py-10">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_75%_10%,rgba(99,102,241,0.18),transparent_30%),linear-gradient(135deg,#020617,#0f172a_58%,#111827)]" />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Link href="/control/login">
            <HourliLogo size="lg" light />
          </Link>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-5 shadow-2xl shadow-black/30 backdrop-blur-2xl sm:p-6">
          <div className="mb-6">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-400/10 shadow-xl shadow-indigo-950/40">
              {phase === "expired" ? <ShieldAlert className="h-7 w-7 text-amber-300" /> : <KeyRound className="h-7 w-7 text-indigo-300" />}
            </div>
            <h1 className="text-3xl font-black text-white" style={{ letterSpacing: "-0.04em" }}>
              {phase === "request" ? "Reset password" : phase === "expired" ? "Reset link expired" : "Set a new password"}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              {phase === "request"
                ? "Enter your Control Centre administrator email and we will send a password reset link."
                : phase === "expired"
                  ? "Request a fresh reset link from the Control Centre login page."
                  : "Choose a new password for your Control Centre administrator account."}
            </p>
          </div>

          {phase === "checking" ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
            </div>
          ) : phase === "expired" ? (
            <Link
              href="/control/login"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white text-sm font-bold text-slate-950 transition-all hover:bg-indigo-100 active:scale-[0.98]"
            >
              Back to login
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : phase === "request" ? (
            <form onSubmit={sendReset} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="reset-email" className="text-sm font-semibold text-slate-300">Email</label>
                <input
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none transition-all placeholder:text-slate-600 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>
              <StatusMessage error={error} message={message} />
              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white text-sm font-bold text-slate-950 transition-all hover:bg-indigo-100 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                Send reset link
              </button>
            </form>
          ) : (
            <form onSubmit={updatePassword} className="space-y-4">
              {email && <p className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-slate-300">{email}</p>}
              <div className="space-y-1.5">
                <label htmlFor="new-password" className="text-sm font-semibold text-slate-300">New password</label>
                <div className="relative">
                  <input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                    className="w-full rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 pr-11 text-sm text-white outline-none transition-all placeholder:text-slate-600 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="confirm-password" className="text-sm font-semibold text-slate-300">Confirm password</label>
                <input
                  id="confirm-password"
                  type={showPassword ? "text" : "password"}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                  autoComplete="new-password"
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none transition-all placeholder:text-slate-600 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>
              <StatusMessage error={error} message={message} />
              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white text-sm font-bold text-slate-950 transition-all hover:bg-indigo-100 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                Update password
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

function StatusMessage({ error, message }: { error: string; message: string }) {
  if (error) {
    return (
      <div className="rounded-2xl border border-red-900/50 bg-red-950/40 p-3 text-sm text-red-300">
        {error}
      </div>
    )
  }
  if (message) {
    return (
      <div className="rounded-2xl border border-emerald-800/50 bg-emerald-950/30 p-3 text-sm text-emerald-300">
        {message}
      </div>
    )
  }
  return null
}
