"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { EmailOtpType } from "@supabase/supabase-js"
import { ArrowRight, Eye, EyeOff, KeyRound, Loader2, Mail, ShieldAlert } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { HourliLogo } from "@/components/hourli-logo"

type Phase = "checking" | "request" | "ready" | "expired"

export default function ResetPasswordPage() {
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
      redirectTo: `${window.location.origin}/auth/reset-password`,
    })

    if (resetError) {
      setError(resetError.message || "Could not send reset email.")
      setLoading(false)
      return
    }

    setMessage("If this email belongs to this workspace, a reset link has been sent.")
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

    router.push("/dashboard")
    router.refresh()
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 py-12" style={{ background: "var(--background)" }}>
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <Link href="/auth/login" className="mb-6 opacity-80 transition-opacity hover:opacity-100">
            <HourliLogo size="lg" />
          </Link>
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl" style={{ background: "color-mix(in oklch, var(--primary) 12%, transparent)", border: "1px solid color-mix(in oklch, var(--primary) 20%, transparent)" }}>
            {phase === "expired" ? (
              <ShieldAlert className="h-7 w-7" style={{ color: "var(--destructive)" }} />
            ) : (
              <KeyRound className="h-7 w-7" style={{ color: "var(--primary)" }} />
            )}
          </div>
          <h1 className="text-2xl font-black" style={{ color: "var(--foreground)", letterSpacing: "-0.03em" }}>
            {phase === "request" ? "Reset your password" : phase === "expired" ? "Reset link expired" : "Set a new password"}
          </h1>
          <p className="mt-1.5 text-sm" style={{ color: "var(--muted-foreground)" }}>
            {phase === "request"
              ? "Enter your work email and we will send a reset link for this workspace."
              : phase === "expired"
                ? "Request a fresh reset link from the login page."
                : "Choose a new password to continue to your workspace."}
          </p>
        </div>

        {phase === "checking" ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-5 w-5 animate-spin" style={{ color: "var(--muted-foreground)" }} />
          </div>
        ) : phase === "expired" ? (
          <Link
            href="/auth/login"
            className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-all hover:brightness-110 active:scale-[0.98]"
            style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            Back to sign in
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : phase === "request" ? (
          <form onSubmit={sendReset} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Work email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-[var(--ring)]"
                style={{ borderColor: "var(--input)", background: "var(--background)", color: "var(--foreground)" }}
              />
            </div>
            <StatusMessage error={error} message={message} />
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none"
              style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
              Send reset link
            </button>
          </form>
        ) : (
          <form onSubmit={updatePassword} className="space-y-4">
            {email && (
              <div className="rounded-xl border px-4 py-3 text-sm font-medium" style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}>
                {email}
              </div>
            )}
            <div className="space-y-1.5">
              <label className="text-sm font-medium" style={{ color: "var(--foreground)" }}>New password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                  className="w-full rounded-xl border px-4 py-3 pr-11 text-sm outline-none transition-all focus:ring-2 focus:ring-[var(--ring)]"
                  style={{ borderColor: "var(--input)", background: "var(--background)", color: "var(--foreground)" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--muted-foreground)" }}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Confirm password</label>
              <input
                type={showPassword ? "text" : "password"}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                autoComplete="new-password"
                className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-[var(--ring)]"
                style={{ borderColor: "var(--input)", background: "var(--background)", color: "var(--foreground)" }}
              />
            </div>
            <StatusMessage error={error} message={message} />
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none"
              style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              Update password
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

function StatusMessage({ error, message }: { error: string; message: string }) {
  if (error) {
    return (
      <div className="rounded-xl p-3 text-sm" style={{ background: "color-mix(in oklch, var(--destructive) 10%, transparent)", color: "var(--destructive)" }}>
        {error}
      </div>
    )
  }
  if (message) {
    return (
      <div className="rounded-xl p-3 text-sm" style={{ background: "color-mix(in oklch, var(--primary) 10%, transparent)", color: "var(--primary)" }}>
        {message}
      </div>
    )
  }
  return null
}
