"use client"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Loader2, ArrowRight } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { HourliLogo } from "@/components/hourli-logo"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [resetLoading, setResetLoading] = useState(false)
  const [resetMessage, setResetMessage] = useState("")
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const supabase = createClient()
    await supabase.auth.signOut()

    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    if (signInError) {
      setError(signInError.message)
      setLoading(false)
      return
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setError("Could not get user"); setLoading(false); return }

    const { data: sa } = await supabase.from("superadmins").select("user_id").eq("user_id", user.id).maybeSingle()
    if (sa) { router.push("/control"); router.refresh(); return }

    const { data: profile } = await supabase.from("profiles").select("role, company_id").eq("id", user.id).maybeSingle()
    if (!profile?.company_id) {
      setError("Your account is not linked to a company. Please contact your administrator.")
      setLoading(false)
      return
    }

    router.push(profile.role === "admin" ? "/admin/reports" : "/worker")
    router.refresh()
  }

  async function handlePasswordReset() {
    setError("")
    setResetMessage("")

    if (!email) {
      setError("Enter your work email first, then request a reset link.")
      return
    }

    setResetLoading(true)
    const supabase = createClient()
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    })

    if (resetError) {
      setError(resetError.message || "Could not send reset email.")
      setResetLoading(false)
      return
    }

    setResetMessage("If this email belongs to this workspace, a reset link has been sent.")
    setResetLoading(false)
  }

  return (
    <div className="flex min-h-screen">
      {/* ── Left panel (dark brand) ───────────────────────── */}
      <div className="relative hidden lg:flex w-[440px] shrink-0 flex-col overflow-hidden"
        style={{ background: "linear-gradient(160deg, #07080f 0%, #0b0d1c 60%, #0a0b18 100%)" }}>
        <div className="pointer-events-none absolute inset-0">
          <div className="animate-orb-1 absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full"
            style={{ background: "radial-gradient(circle, rgba(99,102,241,0.25) 0%, transparent 70%)" }} />
          <div className="animate-orb-2 absolute bottom-0 right-0 h-[350px] w-[350px] rounded-full"
            style={{ background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)" }} />
        </div>
        <div className="relative z-10 flex h-full flex-col p-10">
          <HourliLogo size="md" light />
          <div className="flex flex-1 flex-col justify-center">
            <blockquote className="text-3xl font-black text-white leading-tight" style={{ letterSpacing: "-0.03em" }}>
              &quot;Every extra hour,<br />finally counted.&quot;
            </blockquote>
            <p className="mt-5 text-sm leading-relaxed text-white/40">
              Join the teams that use Hourli to make sure every minute of extra effort is recognized and rewarded.
            </p>
            <div className="mt-10 flex flex-col gap-3">
              {["Simple logging — less than 30 seconds", "Admin dashboard with live insights", "Export to PDF or Excel in one click"].map(point => (
                <div key={point} className="flex items-center gap-3 text-sm text-white/50">
                  <div className="h-1.5 w-1.5 rounded-full shrink-0" style={{ background: "#6366f1" }} />
                  {point}
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs text-white/20">© {new Date().getFullYear()} Hourli</p>
        </div>
      </div>

      {/* ── Right panel (form) ────────────────────────────── */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12" style={{ background: "var(--background)" }}>
        {/* Mobile logo */}
        <div className="mb-8 lg:hidden">
          <Link href="/"><HourliLogo size="lg" /></Link>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h1 className="text-2xl font-black" style={{ color: "var(--foreground)", letterSpacing: "-0.03em" }}>Welcome back</h1>
            <p className="mt-1.5 text-sm" style={{ color: "var(--muted-foreground)" }}>Sign in to your account to continue.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Email</label>
              <input
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-[var(--ring)]"
                style={{ borderColor: "var(--input)", background: "var(--background)", color: "var(--foreground)" }}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-3">
                <label className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Password</label>
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  disabled={resetLoading}
                  className="text-xs font-semibold transition-colors hover:brightness-110 disabled:pointer-events-none disabled:opacity-60"
                  style={{ color: "var(--primary)" }}
                >
                  {resetLoading ? "Sending..." : "Forgot password?"}
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="w-full rounded-xl border px-4 py-3 pr-11 text-sm outline-none transition-all focus:ring-2 focus:ring-[var(--ring)]"
                  style={{ borderColor: "var(--input)", background: "var(--background)", color: "var(--foreground)" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--muted-foreground)" }}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl p-3 text-sm" style={{ background: "color-mix(in oklch, var(--destructive) 10%, transparent)", color: "var(--destructive)" }}>
                {error}
              </div>
            )}
            {resetMessage && (
              <div className="rounded-xl p-3 text-sm" style={{ background: "color-mix(in oklch, var(--primary) 10%, transparent)", color: "var(--primary)" }}>
                {resetMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none"
              style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              Sign in
            </button>
          </form>

          <p className="mt-6 text-center text-sm" style={{ color: "var(--muted-foreground)" }}>
            Don&apos;t have an account?{" "}
            <Link href="/auth/register" className="font-semibold" style={{ color: "var(--primary)" }}>
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
