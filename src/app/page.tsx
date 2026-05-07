import Link from "next/link"
import { Shield, Download, Palette, Users, ArrowRight, Zap, CheckCircle, Minus, Plus } from "lucide-react"
import { HourliLogo } from "@/components/hourli-logo"

/* ─── Inline mini-UI previews ──────────────────────────── */

function WorkerPreview() {
  return (
    <div className="mt-6 select-none">
      <p className="mb-1 text-xs font-semibold" style={{ color: "var(--muted-foreground)" }}>
        Good afternoon, Sarah
      </p>
      <p className="mb-4 text-[11px]" style={{ color: "color-mix(in oklch, var(--muted-foreground) 60%, transparent)" }}>
        Wednesday, 7 May
      </p>
      {/* Hours display */}
      <div className="flex items-center rounded-2xl border-2"
        style={{ borderColor: "color-mix(in oklch, var(--primary) 35%, var(--border))", background: "color-mix(in oklch, var(--primary) 5%, var(--background))" }}>
        <div className="flex h-16 w-12 items-center justify-center" style={{ color: "var(--muted-foreground)" }}>
          <Minus className="h-4 w-4" />
        </div>
        <div className="flex flex-1 flex-col items-center py-2">
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-black leading-none" style={{ color: "var(--primary)", letterSpacing: "-0.04em" }}>8.0</span>
            <span className="text-base font-semibold" style={{ color: "color-mix(in oklch, var(--primary) 55%, transparent)" }}>hrs</span>
          </div>
          <span className="mt-0.5 text-[10px]" style={{ color: "var(--muted-foreground)" }}>Full day logged</span>
        </div>
        <div className="flex h-16 w-12 items-center justify-center" style={{ color: "var(--muted-foreground)" }}>
          <Plus className="h-4 w-4" />
        </div>
      </div>
      {/* Quick picks */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {[4, 6, 7.5, 8, 9, 10].map(h => (
          <span key={h} className="rounded-xl border px-2.5 py-1 text-xs font-semibold"
            style={h === 8
              ? { borderColor: "var(--primary)", background: "color-mix(in oklch, var(--primary) 12%, transparent)", color: "var(--primary)" }
              : { borderColor: "var(--border)", color: "var(--muted-foreground)" }}>
            {h}h
          </span>
        ))}
      </div>
      {/* Submit */}
      <div className="mt-4 flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold"
        style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}>
        <CheckCircle className="h-3.5 w-3.5" />
        Log hours
      </div>
    </div>
  )
}

function DashboardPreview() {
  const bars = [42, 58, 35, 74, 61, 88, 52, 79, 66, 91, 73, 85]
  return (
    <div className="mt-5 space-y-2.5 select-none">
      <div className="grid grid-cols-3 gap-2">
        {[{ v: "1,284h", l: "Hours" }, { v: "24", l: "Team" }, { v: "18", l: "Active" }].map(s => (
          <div key={s.l} className="rounded-xl border p-2.5 text-center"
            style={{ borderColor: "var(--border)", background: "var(--secondary)" }}>
            <p className="text-sm font-black leading-none" style={{ color: "var(--primary)" }}>{s.v}</p>
            <p className="mt-1 text-[9px] font-medium uppercase tracking-wider" style={{ color: "var(--muted-foreground)" }}>{s.l}</p>
          </div>
        ))}
      </div>
      <div className="rounded-xl border p-3" style={{ borderColor: "var(--border)", background: "var(--secondary)" }}>
        <p className="mb-2 text-[9px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted-foreground)" }}>Last 30 days</p>
        <div className="flex h-14 items-end gap-0.5">
          {bars.map((h, i) => (
            <div key={i} className="flex-1 rounded-t-sm transition-all"
              style={{ height: `${h}%`, background: i === bars.length - 1 ? "var(--primary)" : "color-mix(in oklch, var(--primary) 28%, transparent)" }} />
          ))}
        </div>
      </div>
    </div>
  )
}

/* ─── Page ─────────────────────────────────────────────── */

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden" style={{ background: "var(--background)" }}>

      {/* ── Fixed nav ────────────────────────────────────────── */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b"
        style={{ background: "rgba(7,8,15,0.78)", backdropFilter: "blur(14px)", borderColor: "rgba(255,255,255,0.06)" }}>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <HourliLogo size="sm" light />
          <nav className="hidden items-center gap-8 sm:flex">
            <a href="#features" className="nav-link-dark text-sm font-medium">Features</a>
            <a href="#how-it-works" className="nav-link-dark text-sm font-medium">How it works</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/auth/login">
              <span className="text-sm font-medium transition-colors cursor-pointer px-3 py-2"
                style={{ color: "rgba(255,255,255,0.5)" }}>
                Sign in
              </span>
            </Link>
            <Link href="/auth/register">
              <span className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-gray-900 transition-all hover:bg-white/90 active:scale-[0.98]">
                Get started <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* ── Dark hero ─────────────────────────────────────────── */}
      <div className="relative overflow-hidden pt-[60px]"
        style={{ background: "linear-gradient(160deg, #06070e 0%, #0a0c1b 55%, #070918 100%)" }}>

        {/* Dot grid texture */}
        <div className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.035) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }} />

        {/* Gradient orbs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="animate-orb-1 absolute -top-40 -left-40 h-[600px] w-[600px] rounded-full"
            style={{ background: "radial-gradient(circle, rgba(99,102,241,0.24) 0%, transparent 70%)" }} />
          <div className="animate-orb-2 absolute -bottom-20 -right-20 h-[500px] w-[500px] rounded-full"
            style={{ background: "radial-gradient(circle, rgba(99,102,241,0.16) 0%, transparent 70%)" }} />
          <div className="animate-orb-3 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[900px] w-[900px] rounded-full"
            style={{ background: "radial-gradient(circle, rgba(129,140,248,0.05) 0%, transparent 60%)" }} />
        </div>

        {/* Hero content */}
        <div className="relative z-10 mx-auto max-w-6xl px-5 pb-24 pt-20 text-center sm:px-8 sm:pt-32">
          <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium mb-8"
            style={{ borderColor: "rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.6)", backdropFilter: "blur(8px)" }}>
            <Zap className="h-3 w-3" style={{ color: "#818cf8" }} />
            Simple time tracking for modern teams
          </div>

          <h1 className="animate-fade-up-delay-1 font-black text-white"
            style={{ fontSize: "clamp(2.8rem, 8vw, 5.5rem)", letterSpacing: "-0.045em", lineHeight: 1.05 }}>
            Every extra hour,<br />
            <span style={{
              background: "linear-gradient(135deg, #c4b5fd 0%, #a78bfa 30%, #818cf8 60%, #6366f1 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}>
              finally counted.
            </span>
          </h1>

          <p className="animate-fade-up-delay-2 mx-auto mt-7 max-w-lg text-lg leading-relaxed"
            style={{ color: "rgba(255,255,255,0.46)" }}>
            Hourli makes it effortless for workers to log extra time — and gives admins complete visibility in one beautiful dashboard.
          </p>

          <div className="animate-fade-up-delay-3 mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/auth/register">
              <span className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-8 py-3.5 text-base font-semibold text-white shadow-lg transition-all hover:brightness-110 active:scale-[0.98]"
                style={{ background: "#6366f1", boxShadow: "0 8px 32px rgba(99,102,241,0.35)" }}>
                Start for free <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
            <Link href="/auth/login">
              <span className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-8 py-3.5 text-base font-semibold transition-all hover:bg-white/10 active:scale-[0.98]"
                style={{ borderColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)", backdropFilter: "blur(8px)" }}>
                Sign in
              </span>
            </Link>
          </div>

          {/* Trust chips */}
          <div className="animate-fade-in mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {["No credit card required", "Mobile optimised", "White-label ready"].map(t => (
              <span key={t} className="flex items-center gap-1.5 text-xs" style={{ color: "rgba(255,255,255,0.32)" }}>
                <CheckCircle className="h-3 w-3" style={{ color: "#818cf8" }} />
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* App mockup */}
        <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-8">
          {/* Glow beneath mockup */}
          <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 -bottom-6 h-16 w-3/4 rounded-full"
            style={{ background: "rgba(99,102,241,0.35)", filter: "blur(40px)" }} />

          <div className="relative rounded-2xl border shadow-2xl"
            style={{ borderColor: "rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)", backdropFilter: "blur(2px)", boxShadow: "0 40px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04)" }}>
            {/* Browser chrome */}
            <div className="flex items-center gap-2 border-b px-5 py-3" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
              <div className="flex gap-1.5">
                {["rgba(255,255,255,0.12)", "rgba(255,255,255,0.12)", "rgba(255,255,255,0.12)"].map((c, i) => (
                  <div key={i} className="h-3 w-3 rounded-full" style={{ background: c }} />
                ))}
              </div>
              <div className="mx-auto rounded-md border px-4 py-1 text-xs" style={{ borderColor: "rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.28)" }}>
                app.hourli.com/admin
              </div>
            </div>
            {/* Content */}
            <div className="flex min-h-[260px] sm:min-h-[340px]">
              {/* Sidebar */}
              <div className="hidden w-[185px] shrink-0 flex-col gap-1 border-r p-4 sm:flex"
                style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                <div className="mb-5">
                  <span style={{ fontFamily: "var(--font-syne)", fontWeight: 800, fontSize: "1.05rem", letterSpacing: "-0.05em", color: "rgba(255,255,255,0.88)" }}>
                    hour<span style={{ color: "#818cf8" }}>li</span>
                  </span>
                </div>
                {[{ label: "Dashboard", active: true }, { label: "Team" }, { label: "Reports" }, { label: "Settings" }].map(item => (
                  <div key={item.label} className="rounded-xl px-3 py-2 text-xs font-medium"
                    style={item.active
                      ? { background: "#6366f1", color: "white" }
                      : { color: "rgba(255,255,255,0.32)" }}>
                    {item.label}
                  </div>
                ))}
              </div>
              {/* Main */}
              <div className="flex-1 p-5">
                <p className="mb-4 text-[11px] font-semibold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.35)" }}>
                  Overview — May 2026
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 mb-4">
                  {[
                    { label: "Total Hours", value: "1,284h", color: "#818cf8" },
                    { label: "Team Members", value: "24", color: "#34d399" },
                    { label: "Active Today", value: "18", color: "#fb923c" },
                  ].map(stat => (
                    <div key={stat.label} className="rounded-xl border p-3"
                      style={{ borderColor: "rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.035)" }}>
                      <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.35)" }}>{stat.label}</p>
                      <p className="mt-1 text-xl font-black" style={{ color: stat.color }}>{stat.value}</p>
                    </div>
                  ))}
                </div>
                {/* Chart bars */}
                <div className="rounded-xl border p-3" style={{ borderColor: "rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.025)" }}>
                  <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.25)" }}>Hours this month</p>
                  <div className="flex h-16 items-end gap-0.5">
                    {[30,55,40,70,52,88,45,76,62,84,70,92].map((h, i) => (
                      <div key={i} className="flex-1 rounded-t"
                        style={{ height: `${h}%`, background: i === 11 ? "#6366f1" : "rgba(99,102,241,0.25)" }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Gradient fade to light */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-48"
          style={{ background: "linear-gradient(to bottom, transparent 0%, var(--background) 100%)" }} />
      </div>

      {/* ── Light body ────────────────────────────────────────── */}
      <div style={{ background: "var(--background)" }}>

        {/* Stats strip */}
        <div className="mx-auto max-w-6xl px-5 pt-20 sm:px-8">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border sm:grid-cols-4"
            style={{ borderColor: "var(--border)", background: "var(--border)" }}>
            {[
              { value: "48,500+", label: "Hours tracked" },
              { value: "300+",    label: "Teams onboarded" },
              { value: "< 30s",   label: "Time to log hours" },
              { value: "PDF & CSV", label: "Export formats" },
            ].map(s => (
              <div key={s.label} className="flex flex-col items-center justify-center py-6 text-center"
                style={{ background: "var(--card)" }}>
                <p className="text-2xl font-black" style={{ color: "var(--foreground)", letterSpacing: "-0.04em", fontFamily: "var(--font-syne)" }}>
                  {s.value}
                </p>
                <p className="mt-1 text-xs font-medium" style={{ color: "var(--muted-foreground)" }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Features bento ──────────────────────────────────── */}
        <section id="features" className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <div className="mb-14 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--primary)" }}>Features</p>
            <h2 className="font-black" style={{ color: "var(--foreground)", fontSize: "clamp(2rem, 5vw, 3rem)", letterSpacing: "-0.035em" }}>
              Everything you need,<br />nothing you don&apos;t.
            </h2>
          </div>

          {/* Bento: 2 large + 3 small */}
          <div className="grid gap-4 lg:grid-cols-5 lg:grid-rows-[auto_auto]">

            {/* Large: Worker logging */}
            <div className="rounded-2xl border p-6 lg:col-span-2"
              style={{ borderColor: "var(--border)", background: "var(--card)" }}>
              <div className="mb-1 inline-flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ background: "rgba(99,102,241,0.12)" }}>
                <span className="text-base" style={{ color: "#6366f1" }}>⏱</span>
              </div>
              <h3 className="mt-3 text-lg font-bold" style={{ color: "var(--foreground)" }}>Log in seconds</h3>
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--muted-foreground)" }}>
                Workers pick their hours, add a note, and hit log. Done in under 30 seconds, from any device.
              </p>
              <WorkerPreview />
            </div>

            {/* Large: Admin dashboard */}
            <div className="rounded-2xl border p-6 lg:col-span-3"
              style={{ borderColor: "var(--border)", background: "var(--card)" }}>
              <div className="mb-1 inline-flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ background: "rgba(16,185,129,0.12)" }}>
                <span className="text-base" style={{ color: "#10b981" }}>📊</span>
              </div>
              <h3 className="mt-3 text-lg font-bold" style={{ color: "var(--foreground)" }}>Complete visibility</h3>
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--muted-foreground)" }}>
                Admins get a live dashboard — total hours, active workers, trends, and top performers at a glance.
              </p>
              <DashboardPreview />
            </div>

            {/* Small: Export */}
            <div className="rounded-2xl border p-6 lg:col-span-2"
              style={{ borderColor: "var(--border)", background: "var(--card)" }}>
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ background: "rgba(236,72,153,0.1)" }}>
                <Download className="h-5 w-5" style={{ color: "#ec4899" }} />
              </div>
              <h3 className="font-bold" style={{ color: "var(--foreground)" }}>Export in one click</h3>
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--muted-foreground)" }}>
                Download polished PDF reports or clean CSV/Excel files for payroll and analysis — instantly.
              </p>
            </div>

            {/* Small: White-label */}
            <div className="rounded-2xl border p-6"
              style={{ borderColor: "var(--border)", background: "var(--card)" }}>
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ background: "rgba(139,92,246,0.1)" }}>
                <Palette className="h-5 w-5" style={{ color: "#8b5cf6" }} />
              </div>
              <h3 className="font-bold" style={{ color: "var(--foreground)" }}>White-label ready</h3>
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--muted-foreground)" }}>
                Your logo, your colors. Hourli fades away — your brand stays front and center.
              </p>
            </div>

            {/* Small: Access control */}
            <div className="rounded-2xl border p-6"
              style={{ borderColor: "var(--border)", background: "var(--card)" }}>
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ background: "rgba(245,158,11,0.1)" }}>
                <Shield className="h-5 w-5" style={{ color: "#f59e0b" }} />
              </div>
              <h3 className="font-bold" style={{ color: "var(--foreground)" }}>Private by default</h3>
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--muted-foreground)" }}>
                Admins see everything. Workers see only their own logs. No configuration required.
              </p>
            </div>

            {/* Small: Invite codes */}
            <div className="rounded-2xl border p-6"
              style={{ borderColor: "var(--border)", background: "var(--card)" }}>
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ background: "rgba(6,182,212,0.1)" }}>
                <Users className="h-5 w-5" style={{ color: "#06b6d4" }} />
              </div>
              <h3 className="font-bold" style={{ color: "var(--foreground)" }}>Invite code onboarding</h3>
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--muted-foreground)" }}>
                Share a 6-character code and workers are in. No email chains, no setup needed on their end.
              </p>
            </div>

          </div>
        </section>

        {/* ── How it works ────────────────────────────────────── */}
        <section id="how-it-works" className="py-24" style={{ background: "var(--secondary)" }}>
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mb-16 text-center">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--primary)" }}>Getting started</p>
              <h2 className="font-black" style={{ color: "var(--foreground)", fontSize: "clamp(2rem, 5vw, 3rem)", letterSpacing: "-0.035em" }}>
                Up and running<br />in minutes.
              </h2>
            </div>

            <div className="relative grid gap-12 sm:grid-cols-3 sm:gap-6">
              {/* Connecting line (desktop) */}
              <div className="pointer-events-none absolute left-0 right-0 hidden sm:block"
                style={{ top: 28, borderTop: "1.5px dashed color-mix(in oklch, var(--primary) 25%, transparent)" }} />

              {[
                { step: "01", title: "Company is set up", desc: "An admin account is created via the Hourli control panel. A shareable 6-character invite code is generated instantly." },
                { step: "02", title: "Team joins", desc: "Workers sign up with your invite code — no email chain, no spreadsheet, no admin bottleneck." },
                { step: "03", title: "Start logging", desc: "Workers log hours daily. Admins get live insights and can export reports with one click." },
              ].map(item => (
                <div key={item.step} className="relative flex flex-col items-center text-center">
                  {/* Step circle */}
                  <div className="relative z-10 mb-5 flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg"
                    style={{ background: "var(--primary)", boxShadow: "0 8px 24px color-mix(in oklch, var(--primary) 35%, transparent)" }}>
                    <span className="text-base font-black text-white" style={{ fontFamily: "var(--font-syne)" }}>
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mb-2.5 text-base font-bold" style={{ color: "var(--foreground)" }}>{item.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--muted-foreground)" }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ─────────────────────────────────────────────── */}
        <section className="relative overflow-hidden py-28"
          style={{ background: "linear-gradient(150deg, #0e0b2e 0%, #1a1456 40%, #0d0b24 100%)" }}>
          {/* Dot grid */}
          <div className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.03) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }} />
          {/* Orbs */}
          <div className="pointer-events-none absolute -top-20 -right-20 h-[400px] w-[400px] rounded-full"
            style={{ background: "radial-gradient(circle, rgba(129,140,248,0.18) 0%, transparent 70%)" }} />
          <div className="pointer-events-none absolute -bottom-10 -left-10 h-[300px] w-[300px] rounded-full"
            style={{ background: "radial-gradient(circle, rgba(99,102,241,0.14) 0%, transparent 70%)" }} />

          <div className="relative mx-auto max-w-3xl px-5 text-center sm:px-8">
            <h2 className="font-black text-white" style={{ fontSize: "clamp(2rem, 5vw, 3.25rem)", letterSpacing: "-0.035em" }}>
              Ready to track smarter?
            </h2>
            <p className="mx-auto mt-5 max-w-md text-lg" style={{ color: "rgba(255,255,255,0.45)" }}>
              Join the teams making sure every extra hour is recognized and rewarded.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/auth/register">
                <span className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-10 py-4 text-base font-semibold text-gray-900 shadow-xl transition-all hover:bg-white/90 active:scale-[0.98]"
                  style={{ boxShadow: "0 8px 40px rgba(129,140,248,0.3)" }}>
                  Get started free <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
              <Link href="/auth/login">
                <span className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-10 py-4 text-base font-semibold transition-all hover:bg-white/8 active:scale-[0.98]"
                  style={{ borderColor: "rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.65)" }}>
                  Sign in
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* ── Footer ──────────────────────────────────────────── */}
        <footer className="border-t" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
            <HourliLogo size="sm" />
            <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>
              © {new Date().getFullYear()} Hourli. All rights reserved.
            </p>
          </div>
        </footer>

      </div>
    </div>
  )
}
