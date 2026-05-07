"use client"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Loader2, ArrowRight } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { HourliLogo } from "@/components/hourli-logo"

export default function RegisterPage() {
  const router = useRouter()
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [inviteCode, setInviteCode] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")

    if (password.length < 8) {
      setError("Password must be at least 8 characters")
      setLoading(false)
      return
    }

    const supabase = createClient()

    const { data: company, error: companyError } = await supabase
      .from("companies")
      .select("id")
      .eq("invite_code", inviteCode.toUpperCase().trim())
      .maybeSingle()

    if (companyError || !company) {
      setError("Invalid invite code. Please check with your company administrator.")
      setLoading(false)
      return
    }

    const { data: authData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/worker`,
        data: {
          full_name: fullName,
          role: "worker",
          company_id: company.id,
        },
      },
    })

    if (signUpError || !authData.user) {
      setError(signUpError?.message || "Registration failed. Please try again.")
      setLoading(false)
      return
    }

    if (!authData.session) {
      router.push("/auth/confirm-email")
      return
    }

    await supabase.from("profiles").upsert({
      id: authData.user.id,
      full_name: fullName,
      email,
      role: "worker",
      company_id: company.id,
    }, { onConflict: "id" })

    router.push("/worker")
    router.refresh()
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
              "Join your team<br />in seconds."
            </blockquote>
            <p className="mt-5 text-sm leading-relaxed text-white/40">
              Enter your invite code and you&apos;ll be up and logging hours faster than filling out a timesheet spreadsheet.
            </p>
            <div className="mt-10 flex flex-col gap-3">
              {["No admin setup needed on your end", "Log hours from any device", "Your data stays private to you"].map(point => (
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
        <div className="mb-8 lg:hidden">
          <Link href="/"><HourliLogo size="lg" /></Link>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h1 className="text-2xl font-black" style={{ color: "var(--foreground)", letterSpacing: "-0.03em" }}>Join your team</h1>
            <p className="mt-1.5 text-sm" style={{ color: "var(--muted-foreground)" }}>Enter your details and company invite code.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Full name</label>
              <input
                type="text"
                placeholder="Jane Smith"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                required
                autoComplete="name"
                className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-[var(--ring)]"
                style={{ borderColor: "var(--input)", background: "var(--background)", color: "var(--foreground)" }}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Work email</label>
              <input
                type="email"
                placeholder="jane@company.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-[var(--ring)]"
                style={{ borderColor: "var(--input)", background: "var(--background)", color: "var(--foreground)" }}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="new-password"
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

            <div className="space-y-1.5">
              <label className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Company invite code</label>
              <input
                placeholder="AB12CD"
                value={inviteCode}
                onChange={e => setInviteCode(e.target.value.toUpperCase())}
                required
                maxLength={6}
                autoComplete="off"
                className="w-full rounded-xl border px-4 py-3 text-center text-lg font-black tracking-[0.3em] outline-none transition-all focus:ring-2 focus:ring-[var(--ring)]"
                style={{ borderColor: "var(--input)", background: "var(--background)", color: "var(--primary)", fontFamily: "var(--font-mono)" }}
              />
              <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>Ask your administrator for this code.</p>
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
              Create account
            </button>
          </form>

          <p className="mt-6 text-center text-sm" style={{ color: "var(--muted-foreground)" }}>
            Already have an account?{" "}
            <Link href="/auth/login" className="font-semibold" style={{ color: "var(--primary)" }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
