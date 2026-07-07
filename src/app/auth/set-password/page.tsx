"use client"
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Loader2, ArrowRight, ShieldCheck } from "lucide-react"
import type { EmailOtpType } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"
import { HourliLogo } from "@/components/hourli-logo"

type Phase = "checking" | "ready" | "expired"

export default function SetPasswordPage() {
  const router = useRouter()
  const ran = useRef(false)
  const [phase, setPhase] = useState<Phase>("checking")
  const [email, setEmail] = useState<string | null>(null)
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Establish a session from the invite link. Handles all three shapes:
  //  - ?token_hash=…&type=invite   (recommended token-hash email template)
  //  - #access_token=…&refresh_token=…   (default implicit template)
  //  - an existing session (e.g. verified upstream by /auth/callback)
  // Verifying here in the browser (not on link-open) also survives email
  // security scanners that pre-fetch links but don't run JavaScript.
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
          const { error: e } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          })
          if (e) {
            setPhase("expired")
            return
          }
        } else if (tokenHash && type) {
          const { error: e } = await supabase.auth.verifyOtp({
            type: type as EmailOtpType,
            token_hash: tokenHash,
          })
          if (e) {
            setPhase("expired")
            return
          }
        }

        // Scrub the token/hash from the address bar.
        window.history.replaceState({}, "", window.location.pathname)

        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          setEmail(user.email ?? null)
          setPhase("ready")
        } else {
          setPhase("expired")
        }
      } catch {
        setPhase("expired")
      }
    })()
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    if (password.length < 8) {
      setError("Password must be at least 8 characters")
      return
    }
    if (password !== confirm) {
      setError("Passwords do not match")
      return
    }

    setLoading(true)
    const supabase = createClient()
    const { error: updateError } = await supabase.auth.updateUser({ password })
    if (updateError) {
      setError(updateError.message || "Could not set your password. Please try again.")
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
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl" style={{ background: "color-mix(in oklch, var(--primary) 12%, transparent)", border: "1px solid color-mix(in oklch, var(--primary) 20%, transparent)" }}>
            <ShieldCheck className="h-7 w-7" style={{ color: "var(--primary)" }} />
          </div>
          <h1 className="text-2xl font-black" style={{ color: "var(--foreground)", letterSpacing: "-0.03em" }}>
            Set your password
          </h1>
          <p className="mt-1.5 text-sm" style={{ color: "var(--muted-foreground)" }}>
            {phase === "ready" && email ? <>Finish setting up <span className="font-medium">{email}</span></> : "Create a password to access your workspace."}
          </p>
        </div>

        {phase === "checking" ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-5 w-5 animate-spin" style={{ color: "var(--muted-foreground)" }} />
          </div>
        ) : phase === "expired" ? (
          <div className="rounded-xl p-4 text-center text-sm" style={{ background: "color-mix(in oklch, var(--destructive) 10%, transparent)", color: "var(--destructive)" }}>
            <p className="font-semibold">This invite link is invalid or has expired.</p>
            <p className="mt-1" style={{ color: "var(--muted-foreground)" }}>
              Ask your administrator to send a fresh invite, then open the new link.
            </p>
            <Link href="/auth/login" className="mt-3 inline-block font-semibold" style={{ color: "var(--primary)" }}>
              Go to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium" style={{ color: "var(--foreground)" }}>New password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                  className="w-full rounded-xl border px-4 py-3 pr-11 text-sm outline-none transition-all focus:ring-2 focus:ring-[var(--ring)]"
                  style={{ borderColor: "var(--input)", background: "var(--background)", color: "var(--foreground)" }}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--muted-foreground)" }}>
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Confirm password</label>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Re-enter your password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                autoComplete="new-password"
                className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-[var(--ring)]"
                style={{ borderColor: "var(--input)", background: "var(--background)", color: "var(--foreground)" }}
              />
            </div>

            {error && (
              <div className="rounded-xl p-3 text-sm" style={{ background: "color-mix(in oklch, var(--destructive) 10%, transparent)", color: "var(--destructive)" }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none"
              style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              Set password & continue
            </button>
          </form>
        )}

        <div className="mt-8 flex justify-center opacity-60">
          <HourliLogo size="sm" />
        </div>
      </div>
    </div>
  )
}
