import Link from "next/link"
import {
  Shield, Download, Palette, Users, ArrowRight, Zap,
  CheckCircle, Minus, Plus, Star, Mail, MessageSquare,
  BarChart3, Clock,
} from "lucide-react"
import { HourliLogo } from "@/components/hourli-logo"
import { ContactForm } from "@/components/landing/contact-form"
import { LandingNav } from "@/components/landing/landing-nav"

/* ─── Mini-UI Previews ────────────────────────────────── */

function WorkerPreview() {
  return (
    <div className="mt-6 select-none">
      <p className="mb-1 text-xs font-semibold" style={{ color: "var(--muted-foreground)" }}>
        Good afternoon, Sarah
      </p>
      <p className="mb-4 text-[11px]" style={{ color: "color-mix(in oklch, var(--muted-foreground) 60%, transparent)" }}>
        Wednesday, 7 May
      </p>
      <div
        className="flex items-center rounded-2xl border-2"
        style={{
          borderColor: "color-mix(in oklch, var(--primary) 35%, var(--border))",
          background: "color-mix(in oklch, var(--primary) 5%, var(--background))",
        }}
      >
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
      <div className="mt-3 flex flex-wrap gap-1.5">
        {[4, 6, 7.5, 8, 9, 10].map(h => (
          <span
            key={h}
            className="rounded-xl border px-2.5 py-1 text-xs font-semibold"
            style={
              h === 8
                ? { borderColor: "var(--primary)", background: "color-mix(in oklch, var(--primary) 12%, transparent)", color: "var(--primary)" }
                : { borderColor: "var(--border)", color: "var(--muted-foreground)" }
            }
          >
            {h}h
          </span>
        ))}
      </div>
      <div
        className="mt-4 flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold"
        style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
      >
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
          <div
            key={s.l}
            className="rounded-xl border p-2.5 text-center"
            style={{ borderColor: "var(--border)", background: "var(--secondary)" }}
          >
            <p className="text-sm font-black leading-none" style={{ color: "var(--primary)" }}>{s.v}</p>
            <p className="mt-1 text-[9px] font-medium uppercase tracking-wider" style={{ color: "var(--muted-foreground)" }}>{s.l}</p>
          </div>
        ))}
      </div>
      <div className="rounded-xl border p-3" style={{ borderColor: "var(--border)", background: "var(--secondary)" }}>
        <p className="mb-2 text-[9px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted-foreground)" }}>Last 30 days</p>
        <div className="flex h-14 items-end gap-0.5">
          {bars.map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t-sm"
              style={{ height: `${h}%`, background: i === bars.length - 1 ? "var(--primary)" : "color-mix(in oklch, var(--primary) 28%, transparent)" }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

/* ─── Marquee items ───────────────────────────────────── */
const marqueeItems = [
  "Time Tracking", "White Label", "PDF Reports", "Team Management",
  "Overtime Tracking", "Live Dashboard", "Invite Codes", "CSV Export",
  "Mobile Ready", "Privacy First", "One-click Export", "Real-time Insights",
]

/* ─── Page ─────────────────────────────────────────────── */

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden" style={{ background: "var(--background)" }}>

      <LandingNav />

      {/* ── Hero ───────────────────────────────────────────────────── */}
      <div
        className="relative overflow-hidden pt-[60px]"
        style={{ background: "linear-gradient(160deg, #04050e 0%, #080b1c 55%, #060815 100%)" }}
      >
        {/* Dot grid */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.028) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        {/* Orbs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="animate-orb-1 absolute -top-40 -left-40 h-[700px] w-[700px] rounded-full"
            style={{ background: "radial-gradient(circle, rgba(99,102,241,0.22) 0%, transparent 70%)" }}
          />
          <div
            className="animate-orb-2 absolute top-1/3 -right-32 h-[500px] w-[500px] rounded-full"
            style={{ background: "radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)" }}
          />
          <div
            className="animate-orb-3 absolute bottom-0 left-1/3 h-[600px] w-[600px] rounded-full"
            style={{ background: "radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 60%)" }}
          />
        </div>

        {/* Hero text */}
        <div className="relative z-10 mx-auto max-w-6xl px-5 pb-16 pt-20 text-center sm:px-8 sm:pt-28">
          {/* Badge */}
          <div
            className="animate-fade-up mb-8 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium"
            style={{ borderColor: "rgba(99,102,241,0.3)", background: "rgba(99,102,241,0.1)", color: "rgba(255,255,255,0.7)", backdropFilter: "blur(8px)" }}
          >
            <Zap className="h-3 w-3" style={{ color: "#818cf8" }} />
            Built for teams that work overtime
          </div>

          {/* Headline */}
          <h1
            className="animate-fade-up-delay-1 font-black text-white"
            style={{ fontSize: "clamp(3rem, 9vw, 6.5rem)", letterSpacing: "-0.05em", lineHeight: 1.0 }}
          >
            Every extra hour,
            <br />
            <span style={{
              background: "linear-gradient(135deg, #e0c3fc 0%, #a78bfa 35%, #818cf8 65%, #6366f1 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}>
              finally counted.
            </span>
          </h1>

          <p
            className="animate-fade-up-delay-2 mx-auto mt-8 max-w-xl text-lg leading-relaxed"
            style={{ color: "rgba(255,255,255,0.42)" }}
          >
            Hourli makes it effortless for workers to log extra time — and gives admins
            complete visibility in one beautiful, white-label dashboard.
          </p>

          {/* CTAs */}
          <div className="animate-fade-up-delay-3 mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/auth/register">
              <span
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-8 py-4 text-base font-semibold text-white transition-all hover:brightness-110 active:scale-[0.98]"
                style={{ background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)", boxShadow: "0 8px 40px rgba(99,102,241,0.4)" }}
              >
                Start for free <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
            <a href="#how-it-works">
              <span
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-8 py-4 text-base font-semibold transition-all hover:bg-white/8 active:scale-[0.98]"
                style={{ borderColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.65)" }}
              >
                See how it works
              </span>
            </a>
          </div>

          {/* Trust chips */}
          <div className="animate-fade-in mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {["No credit card required", "White-label ready", "Mobile optimised"].map(t => (
              <span key={t} className="flex items-center gap-1.5 text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
                <CheckCircle className="h-3 w-3" style={{ color: "#818cf8" }} />
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* ── Perspective hero mockup ── */}
        <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-8">
          {/* Glow */}
          <div
            className="pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 h-20 w-2/3 rounded-full"
            style={{ background: "rgba(99,102,241,0.4)", filter: "blur(50px)" }}
          />

          {/* Perspective wrapper */}
          <div style={{ perspective: "1400px" }}>
            <div
              className="relative rounded-2xl border shadow-2xl"
              style={{
                borderColor: "rgba(255,255,255,0.09)",
                background: "rgba(255,255,255,0.025)",
                boxShadow: "0 50px 100px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.05)",
                transform: "rotateX(5deg) rotateY(-2deg)",
                transformStyle: "preserve-3d",
              }}
            >
              {/* Browser chrome */}
              <div className="flex items-center gap-2 border-b px-5 py-3" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                <div className="flex gap-1.5">
                  {["#ff5f57", "#febc2e", "#28c840"].map((c, i) => (
                    <div key={i} className="h-3 w-3 rounded-full" style={{ background: c, opacity: 0.7 }} />
                  ))}
                </div>
                <div
                  className="mx-auto rounded-md border px-4 py-1 text-xs"
                  style={{ borderColor: "rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.28)" }}
                >
                  app.hourli.com/admin
                </div>
              </div>

              {/* App content */}
              <div className="flex min-h-[260px] sm:min-h-[340px]">
                {/* Sidebar */}
                <div
                  className="hidden w-[185px] shrink-0 flex-col gap-1 border-r p-4 sm:flex"
                  style={{ borderColor: "rgba(255,255,255,0.06)" }}
                >
                  <div className="mb-5">
                    <span style={{ fontFamily: "var(--font-syne)", fontWeight: 800, fontSize: "1.05rem", letterSpacing: "-0.05em", color: "rgba(255,255,255,0.88)" }}>
                      hour<span style={{ color: "#818cf8" }}>li</span>
                    </span>
                  </div>
                  {[{ label: "Dashboard", active: true }, { label: "Team" }, { label: "Reports" }, { label: "Settings" }].map(item => (
                    <div
                      key={item.label}
                      className="rounded-xl px-3 py-2 text-xs font-medium"
                      style={item.active ? { background: "#6366f1", color: "white" } : { color: "rgba(255,255,255,0.32)" }}
                    >
                      {item.label}
                    </div>
                  ))}
                </div>

                {/* Main */}
                <div className="flex-1 p-5">
                  <p className="mb-4 text-[11px] font-semibold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.3)" }}>
                    Overview — May 2026
                  </p>
                  <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {[
                      { label: "Total Hours", value: "1,284h", color: "#818cf8" },
                      { label: "Team Members", value: "24",    color: "#34d399" },
                      { label: "Active Today",  value: "18",   color: "#fb923c" },
                    ].map(stat => (
                      <div key={stat.label} className="rounded-xl border p-3" style={{ borderColor: "rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.04)" }}>
                        <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.32)" }}>{stat.label}</p>
                        <p className="mt-1 text-xl font-black" style={{ color: stat.color }}>{stat.value}</p>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl border p-3" style={{ borderColor: "rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.025)" }}>
                    <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.22)" }}>
                      Hours this month
                    </p>
                    <div className="flex h-16 items-end gap-0.5">
                      {[30, 55, 40, 70, 52, 88, 45, 76, 62, 84, 70, 92].map((h, i) => (
                        <div
                          key={i}
                          className="flex-1 rounded-t"
                          style={{ height: `${h}%`, background: i === 11 ? "#6366f1" : "rgba(99,102,241,0.25)" }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Floating notification card 1 — top right */}
          <div
            className="animate-float pointer-events-none absolute -top-5 -right-4 sm:-right-10"
            style={{ zIndex: 20 }}
          >
            <div
              className="flex items-center gap-2.5 rounded-2xl border px-4 py-3 shadow-xl"
              style={{ background: "rgba(15,16,30,0.88)", backdropFilter: "blur(16px)", borderColor: "rgba(255,255,255,0.1)" }}
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75" style={{ background: "#34d399" }} />
                <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: "#34d399" }} />
              </span>
              <div>
                <p className="text-xs font-semibold" style={{ color: "rgba(255,255,255,0.88)" }}>Sarah logged 9h</p>
                <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.35)" }}>Just now</p>
              </div>
            </div>
          </div>

          {/* Floating notification card 2 — bottom left */}
          <div
            className="animate-float-delay pointer-events-none absolute -bottom-5 -left-4 sm:-left-12"
            style={{ zIndex: 20 }}
          >
            <div
              className="flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-xl"
              style={{ background: "rgba(15,16,30,0.88)", backdropFilter: "blur(16px)", borderColor: "rgba(255,255,255,0.1)" }}
            >
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                style={{ background: "rgba(99,102,241,0.2)" }}
              >
                <Download className="h-3.5 w-3.5" style={{ color: "#818cf8" }} />
              </div>
              <div>
                <p className="text-xs font-semibold" style={{ color: "rgba(255,255,255,0.88)" }}>PDF ready</p>
                <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.35)" }}>May report · 24 members</p>
              </div>
            </div>
          </div>
        </div>

        {/* Gradient fade */}
        <div
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-48"
          style={{ background: "linear-gradient(to bottom, transparent 0%, var(--background) 100%)" }}
        />
      </div>

      {/* ── Light body ─────────────────────────────────────────────── */}
      <div style={{ background: "var(--background)" }}>

        {/* Stats row */}
        <div className="mx-auto max-w-6xl px-5 pt-24 sm:px-8">
          <div
            className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border sm:grid-cols-4"
            style={{ borderColor: "var(--border)", background: "var(--border)" }}
          >
            {[
              { value: "48,500+", label: "Hours tracked", icon: <Clock className="h-4 w-4" /> },
              { value: "300+",    label: "Teams onboarded", icon: <Users className="h-4 w-4" /> },
              { value: "< 30s",  label: "Time to log hours", icon: <Zap className="h-4 w-4" /> },
              { value: "PDF & CSV", label: "Export formats", icon: <Download className="h-4 w-4" /> },
            ].map(s => (
              <div key={s.label} className="flex flex-col items-center justify-center gap-1 py-8 text-center" style={{ background: "var(--card)" }}>
                <div style={{ color: "var(--primary)", opacity: 0.7 }}>{s.icon}</div>
                <p className="mt-1 text-2xl font-black" style={{ color: "var(--foreground)", letterSpacing: "-0.04em", fontFamily: "var(--font-syne)" }}>
                  {s.value}
                </p>
                <p className="text-xs font-medium" style={{ color: "var(--muted-foreground)" }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Marquee ─────────────────────────────────────────────── */}
        <div className="mt-20 overflow-hidden border-y py-5" style={{ borderColor: "var(--border)" }}>
          <div className="animate-marquee flex w-max items-center gap-12">
            {[...marqueeItems, ...marqueeItems].map((item, i) => (
              <span key={i} className="flex shrink-0 items-center gap-3 text-sm font-semibold" style={{ color: "var(--muted-foreground)" }}>
                <span className="h-1 w-1 rounded-full" style={{ background: "var(--primary)", opacity: 0.6 }} />
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* ── Features bento ──────────────────────────────────────── */}
        <section id="features" className="mx-auto max-w-6xl px-5 py-28 sm:px-8">
          <div className="mb-16 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--primary)" }}>Features</p>
            <h2
              className="font-black"
              style={{ color: "var(--foreground)", fontSize: "clamp(2rem, 5vw, 3.25rem)", letterSpacing: "-0.04em" }}
            >
              Everything you need,
              <br />
              <span style={{
                background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}>
                nothing you don&apos;t.
              </span>
            </h2>
          </div>

          <div className="grid gap-4 lg:grid-cols-5">

            {/* Large: Worker logging */}
            <div
              className="rounded-2xl border p-6 lg:col-span-2"
              style={{ borderColor: "var(--border)", background: "var(--card)", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}
            >
              <div
                className="mb-1 inline-flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.15)" }}
              >
                <Clock className="h-5 w-5" style={{ color: "#6366f1" }} />
              </div>
              <h3 className="mt-4 text-lg font-bold" style={{ color: "var(--foreground)" }}>Log in seconds</h3>
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--muted-foreground)" }}>
                Workers pick their hours, add a note, and hit log. Done in under 30 seconds, from any device.
              </p>
              <WorkerPreview />
            </div>

            {/* Large: Admin dashboard */}
            <div
              className="rounded-2xl border p-6 lg:col-span-3"
              style={{ borderColor: "var(--border)", background: "var(--card)", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}
            >
              <div
                className="mb-1 inline-flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.15)" }}
              >
                <BarChart3 className="h-5 w-5" style={{ color: "#10b981" }} />
              </div>
              <h3 className="mt-4 text-lg font-bold" style={{ color: "var(--foreground)" }}>Complete visibility</h3>
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--muted-foreground)" }}>
                Admins get a live dashboard — total hours, active workers, trends, and top performers at a glance.
              </p>
              <DashboardPreview />
            </div>

            {/* Small cards */}
            {[
              {
                icon: <Download className="h-5 w-5" />, color: "#ec4899", bg: "rgba(236,72,153,0.1)", border: "rgba(236,72,153,0.15)",
                title: "Export in one click",
                desc: "Download polished PDF reports or clean CSV files for payroll — instantly.",
              },
              {
                icon: <Palette className="h-5 w-5" />, color: "#8b5cf6", bg: "rgba(139,92,246,0.1)", border: "rgba(139,92,246,0.15)",
                title: "White-label ready",
                desc: "Your logo, your colors. Hourli fades away — your brand stays front and center.",
              },
              {
                icon: <Shield className="h-5 w-5" />, color: "#f59e0b", bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.15)",
                title: "Private by default",
                desc: "Admins see everything. Workers see only their own logs. No configuration needed.",
              },
              {
                icon: <Users className="h-5 w-5" />, color: "#06b6d4", bg: "rgba(6,182,212,0.1)", border: "rgba(6,182,212,0.15)",
                title: "Invite code onboarding",
                desc: "Share a 6-character code and workers are in. No email chains or admin overhead.",
              },
              {
                icon: <Zap className="h-5 w-5" />, color: "#f97316", bg: "rgba(249,115,22,0.1)", border: "rgba(249,115,22,0.15)",
                title: "Instant notifications",
                desc: "Admins are alerted when team members log exceptional hours, so nothing slips by.",
              },
            ].map(card => (
              <div
                key={card.title}
                className="rounded-2xl border p-6"
                style={{ borderColor: "var(--border)", background: "var(--card)" }}
              >
                <div
                  className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{ background: card.bg, border: `1px solid ${card.border}` }}
                >
                  <span style={{ color: card.color }}>{card.icon}</span>
                </div>
                <h3 className="font-bold" style={{ color: "var(--foreground)" }}>{card.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--muted-foreground)" }}>{card.desc}</p>
              </div>
            ))}

          </div>
        </section>

        {/* ── Testimonials ────────────────────────────────────────── */}
        <section
          className="relative overflow-hidden py-28"
          style={{ background: "linear-gradient(150deg, #0a0c1e 0%, #14112e 50%, #080b1c 100%)" }}
        >
          <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.025) 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
          <div className="pointer-events-none absolute -top-20 left-1/4 h-[400px] w-[400px] rounded-full" style={{ background: "radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)" }} />
          <div className="pointer-events-none absolute -bottom-10 right-1/4 h-[300px] w-[300px] rounded-full" style={{ background: "radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)" }} />

          <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mb-14 text-center">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest" style={{ color: "#818cf8" }}>Testimonials</p>
              <h2
                className="font-black text-white"
                style={{ fontSize: "clamp(2rem, 5vw, 3rem)", letterSpacing: "-0.04em" }}
              >
                Teams that trust Hourli
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              {[
                {
                  quote: "We went from messy spreadsheets to Hourli in a single afternoon. Our workers love how quick it is — they actually log their hours now.",
                  name: "Alex M.",
                  title: "Operations Manager",
                  company: "BuildCo",
                  initials: "AM",
                  color: "#6366f1",
                },
                {
                  quote: "The admin dashboard shows me exactly who's been putting in extra hours. No more chasing people for timesheets at the end of the month.",
                  name: "Sarah K.",
                  title: "HR Director",
                  company: "Nexus Labs",
                  initials: "SK",
                  color: "#10b981",
                },
                {
                  quote: "The white-label feature means our clients think it's our own product. It's been a genuine competitive advantage for our agency.",
                  name: "James R.",
                  title: "CEO",
                  company: "Meridian Agency",
                  initials: "JR",
                  color: "#f59e0b",
                },
              ].map(t => (
                <div
                  key={t.name}
                  className="flex flex-col rounded-2xl border p-6"
                  style={{ borderColor: "rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", backdropFilter: "blur(8px)" }}
                >
                  {/* Stars */}
                  <div className="mb-4 flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" style={{ color: "#fbbf24" }} />
                    ))}
                  </div>
                  <p className="flex-1 text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.65)" }}>
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div className="mt-6 flex items-center gap-3">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
                      style={{ background: t.color }}
                    >
                      {t.initials}
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.88)" }}>{t.name}</p>
                      <p className="text-xs" style={{ color: "rgba(255,255,255,0.38)" }}>{t.title} · {t.company}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Pricing ─────────────────────────────────────────────── */}
        <section id="pricing" className="mx-auto max-w-6xl px-5 py-28 sm:px-8">
          <div className="mb-16 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--primary)" }}>Pricing</p>
            <h2
              className="font-black"
              style={{ color: "var(--foreground)", fontSize: "clamp(2rem, 5vw, 3rem)", letterSpacing: "-0.04em" }}
            >
              Simple, honest pricing
            </h2>
            <p className="mx-auto mt-4 max-w-md text-base" style={{ color: "var(--muted-foreground)" }}>
              Start free. Scale when you're ready. No hidden fees.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            {/* Starter */}
            <div className="rounded-2xl border p-8" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted-foreground)" }}>Starter</p>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-black" style={{ color: "var(--foreground)", fontFamily: "var(--font-syne)", letterSpacing: "-0.04em" }}>Free</span>
              </div>
              <p className="mt-1 text-sm" style={{ color: "var(--muted-foreground)" }}>Up to 5 workers · forever</p>
              <Link href="/auth/register">
                <span
                  className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition-all hover:bg-white/5 active:scale-[0.98]"
                  style={{ borderColor: "var(--border)", color: "var(--foreground)" }}
                >
                  Get started free
                </span>
              </Link>
              <ul className="mt-8 space-y-3">
                {["1 admin account", "Up to 5 workers", "Basic reporting", "Invite code onboarding", "CSV export"].map(f => (
                  <li key={f} className="flex items-center gap-2.5 text-sm" style={{ color: "var(--foreground)" }}>
                    <CheckCircle className="h-4 w-4 shrink-0" style={{ color: "var(--primary)" }} />
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            {/* Growth — highlighted */}
            <div
              className="relative rounded-2xl p-8"
              style={{
                background: "linear-gradient(160deg, #6366f1 0%, #7c3aed 100%)",
                boxShadow: "0 20px 60px rgba(99,102,241,0.35)",
              }}
            >
              <div
                className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full border px-3 py-0.5 text-xs font-bold"
                style={{ background: "white", color: "#6366f1", borderColor: "rgba(255,255,255,0.3)" }}
              >
                Most popular
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.65)" }}>Growth</p>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-black text-white" style={{ fontFamily: "var(--font-syne)", letterSpacing: "-0.04em" }}>$29</span>
                <span className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.55)" }}>/mo</span>
              </div>
              <p className="mt-1 text-sm" style={{ color: "rgba(255,255,255,0.55)" }}>Up to 50 workers</p>
              <Link href="/auth/register">
                <span className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white py-3 text-sm font-semibold text-gray-900 transition-all hover:bg-white/90 active:scale-[0.98]">
                  Start 14-day trial <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
              <ul className="mt-8 space-y-3">
                {["Everything in Starter", "Up to 50 workers", "PDF & CSV reports", "White-label branding", "Logo & color customization", "Priority support"].map(f => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-white">
                    <CheckCircle className="h-4 w-4 shrink-0" style={{ color: "rgba(255,255,255,0.7)" }} />
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            {/* Scale */}
            <div className="rounded-2xl border p-8" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted-foreground)" }}>Scale</p>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-black" style={{ color: "var(--foreground)", fontFamily: "var(--font-syne)", letterSpacing: "-0.04em" }}>$99</span>
                <span className="text-sm font-medium" style={{ color: "var(--muted-foreground)" }}>/mo</span>
              </div>
              <p className="mt-1 text-sm" style={{ color: "var(--muted-foreground)" }}>Unlimited workers</p>
              <a href="#contact">
                <span
                  className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition-all hover:bg-white/5 active:scale-[0.98]"
                  style={{ borderColor: "var(--border)", color: "var(--foreground)" }}
                >
                  Talk to us
                </span>
              </a>
              <ul className="mt-8 space-y-3">
                {["Everything in Growth", "Unlimited workers", "Dedicated account manager", "Custom domain support", "SSO / SAML", "SLA guarantee"].map(f => (
                  <li key={f} className="flex items-center gap-2.5 text-sm" style={{ color: "var(--foreground)" }}>
                    <CheckCircle className="h-4 w-4 shrink-0" style={{ color: "var(--primary)" }} />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ── How it works ────────────────────────────────────────── */}
        <section id="how-it-works" className="py-28" style={{ background: "var(--secondary)" }}>
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mb-16 text-center">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--primary)" }}>Getting started</p>
              <h2
                className="font-black"
                style={{ color: "var(--foreground)", fontSize: "clamp(2rem, 5vw, 3rem)", letterSpacing: "-0.04em" }}
              >
                Up and running<br />in minutes.
              </h2>
            </div>

            <div className="relative grid gap-12 sm:grid-cols-3 sm:gap-8">
              <div
                className="pointer-events-none absolute left-0 right-0 hidden sm:block"
                style={{ top: 28, borderTop: "1.5px dashed color-mix(in oklch, var(--primary) 25%, transparent)" }}
              />
              {[
                { step: "01", title: "Company is set up", desc: "An admin account is created. A shareable 6-character invite code is generated instantly — no waiting." },
                { step: "02", title: "Team joins",         desc: "Workers sign up with your invite code. No email chains, no spreadsheet, no bottleneck." },
                { step: "03", title: "Start logging",      desc: "Workers log hours daily. Admins get live insights and export reports with one click." },
              ].map(item => (
                <div key={item.step} className="relative flex flex-col items-center text-center">
                  <div
                    className="relative z-10 mb-6 flex h-14 w-14 items-center justify-center rounded-2xl"
                    style={{ background: "var(--primary)", boxShadow: "0 8px 24px color-mix(in oklch, var(--primary) 35%, transparent)" }}
                  >
                    <span className="text-base font-black text-white" style={{ fontFamily: "var(--font-syne)" }}>{item.step}</span>
                  </div>
                  <h3 className="mb-2.5 text-base font-bold" style={{ color: "var(--foreground)" }}>{item.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--muted-foreground)" }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Contact ─────────────────────────────────────────────── */}
        <section id="contact" className="mx-auto max-w-6xl px-5 py-28 sm:px-8">
          <div className="grid gap-16 lg:grid-cols-2 lg:gap-20">

            {/* Left: info */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--primary)" }}>Get in touch</p>
              <h2
                className="font-black"
                style={{ color: "var(--foreground)", fontSize: "clamp(2rem, 4vw, 2.75rem)", letterSpacing: "-0.04em" }}
              >
                Let&apos;s talk about<br />your team.
              </h2>
              <p className="mt-5 text-base leading-relaxed" style={{ color: "var(--muted-foreground)" }}>
                Whether you have questions about pricing, need a custom plan, or just want to see if Hourli is a good fit — we'd love to hear from you.
              </p>

              <div className="mt-10 space-y-6">
                {[
                  {
                    icon: <Mail className="h-5 w-5" />, color: "#6366f1", bg: "rgba(99,102,241,0.1)",
                    label: "Email us", value: "hello@hourli.com",
                  },
                  {
                    icon: <MessageSquare className="h-5 w-5" />, color: "#10b981", bg: "rgba(16,185,129,0.1)",
                    label: "Response time", value: "Within one business day",
                  },
                  {
                    icon: <CheckCircle className="h-5 w-5" />, color: "#f59e0b", bg: "rgba(245,158,11,0.1)",
                    label: "Enterprise?", value: "We offer custom plans and onboarding",
                  },
                ].map(c => (
                  <div key={c.label} className="flex items-start gap-4">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                      style={{ background: c.bg }}
                    >
                      <span style={{ color: c.color }}>{c.icon}</span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted-foreground)" }}>{c.label}</p>
                      <p className="mt-0.5 text-sm font-medium" style={{ color: "var(--foreground)" }}>{c.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: form */}
            <div
              className="rounded-2xl border p-8"
              style={{ borderColor: "var(--border)", background: "var(--card)" }}
            >
              <ContactForm />
            </div>
          </div>
        </section>

        {/* ── CTA ─────────────────────────────────────────────────── */}
        <section
          className="relative overflow-hidden py-32"
          style={{ background: "linear-gradient(150deg, #0e0b2e 0%, #1a1456 40%, #0d0b24 100%)" }}
        >
          <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.025) 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
          <div className="pointer-events-none absolute -top-20 -right-20 h-[500px] w-[500px] rounded-full" style={{ background: "radial-gradient(circle, rgba(129,140,248,0.16) 0%, transparent 70%)" }} />
          <div className="pointer-events-none absolute -bottom-10 -left-10 h-[400px] w-[400px] rounded-full" style={{ background: "radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)" }} />

          <div className="relative mx-auto max-w-3xl px-5 text-center sm:px-8">
            <div
              className="mb-8 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium"
              style={{ borderColor: "rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.6)" }}
            >
              <Zap className="h-3 w-3" style={{ color: "#818cf8" }} />
              Get started in under 2 minutes
            </div>
            <h2
              className="font-black text-white"
              style={{ fontSize: "clamp(2.25rem, 6vw, 4rem)", letterSpacing: "-0.04em" }}
            >
              Ready to track smarter?
            </h2>
            <p className="mx-auto mt-6 max-w-md text-lg" style={{ color: "rgba(255,255,255,0.42)" }}>
              Join the teams making sure every extra hour is recognised and rewarded.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/auth/register">
                <span
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-10 py-4 text-base font-semibold text-gray-900 transition-all hover:bg-white/90 active:scale-[0.98]"
                  style={{ boxShadow: "0 8px 40px rgba(129,140,248,0.3)" }}
                >
                  Get started free <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
              <a href="#contact">
                <span
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-10 py-4 text-base font-semibold transition-all hover:bg-white/8 active:scale-[0.98]"
                  style={{ borderColor: "rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.65)" }}
                >
                  Contact us
                </span>
              </a>
            </div>
          </div>
        </section>

        {/* ── Footer ──────────────────────────────────────────────── */}
        <footer className="border-t" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
          <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
            <div className="grid gap-10 sm:grid-cols-4">
              <div className="sm:col-span-1">
                <HourliLogo size="sm" />
                <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--muted-foreground)" }}>
                  Simple time tracking for teams that work hard.
                </p>
              </div>
              <div>
                <p className="mb-4 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--foreground)" }}>Product</p>
                <ul className="space-y-2.5">
                  {[["#features", "Features"], ["#pricing", "Pricing"], ["#how-it-works", "How it works"]].map(([href, label]) => (
                    <li key={label}>
                      <a href={href} className="text-sm transition-colors hover:opacity-80" style={{ color: "var(--muted-foreground)" }}>
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-4 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--foreground)" }}>Company</p>
                <ul className="space-y-2.5">
                  {[["#contact", "Contact"], ["#", "Blog"], ["#", "Privacy"]].map(([href, label]) => (
                    <li key={label}>
                      <a href={href} className="text-sm transition-colors hover:opacity-80" style={{ color: "var(--muted-foreground)" }}>
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-4 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--foreground)" }}>Get started</p>
                <ul className="space-y-2.5">
                  {[["/auth/register", "Sign up free"], ["/auth/login", "Sign in"], ["#contact", "Request demo"]].map(([href, label]) => (
                    <li key={label}>
                      <Link href={href} className="text-sm transition-colors hover:opacity-80" style={{ color: "var(--muted-foreground)" }}>
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t pt-8 sm:flex-row" style={{ borderColor: "var(--border)" }}>
              <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                © {new Date().getFullYear()} Hourli. All rights reserved.
              </p>
              <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                Built for teams that deserve better.
              </p>
            </div>
          </div>
        </footer>

      </div>
    </div>
  )
}
