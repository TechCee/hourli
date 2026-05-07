"use client"
import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowRight, Menu, X } from "lucide-react"
import { HourliLogo } from "@/components/hourli-logo"

const links = [
  { href: "#features",     label: "Features" },
  { href: "#pricing",      label: "Pricing" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#contact",      label: "Contact" },
]

export function LandingNav() {
  const [scrolled,    setScrolled]    = useState(false)
  const [progress,    setProgress]    = useState(0)
  const [mobileOpen,  setMobileOpen]  = useState(false)

  useEffect(() => {
    function onScroll() {
      const top       = window.scrollY
      const docH      = document.documentElement.scrollHeight - window.innerHeight
      setScrolled(top > 40)
      setProgress(docH > 0 ? (top / docH) * 100 : 0)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  /* Close mobile menu on hash-link click */
  function close() { setMobileOpen(false) }

  return (
    <>
      {/* ── Main nav bar ─────────────────────────────────────── */}
      <header
        className="fixed left-0 right-0 top-0 z-50 transition-all duration-300"
        style={{
          background: scrolled ? "rgba(6,7,14,0.94)" : "rgba(6,7,14,0.55)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottom: `1px solid ${scrolled ? "rgba(255,255,255,0.07)" : "transparent"}`,
          boxShadow: scrolled ? "0 8px 40px rgba(0,0,0,0.5)" : "none",
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 sm:px-8">

          {/* Logo */}
          <Link href="/" className="group relative flex items-center gap-2.5">
            {/* Hover glow behind logo */}
            <span
              className="pointer-events-none absolute -inset-3 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{ background: "radial-gradient(circle, rgba(129,140,248,0.2) 0%, transparent 70%)", filter: "blur(6px)" }}
            />
            <HourliLogo size="sm" light />
          </Link>

          {/* Center pill nav — desktop only */}
          <nav
            className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-0.5 rounded-full border px-2 py-2 sm:flex"
            style={{
              background: "rgba(255,255,255,0.04)",
              borderColor: "rgba(255,255,255,0.1)",
              backdropFilter: "blur(10px)",
            }}
          >
            {links.map(link => (
              <a
                key={link.href}
                href={link.href}
                className="landing-link rounded-full px-4 py-1.5 text-sm font-medium"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <Link href="/auth/login" className="hidden sm:block">
              <span
                className="cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-all"
                style={{ color: "rgba(255,255,255,0.45)" }}
              >
                Sign in
              </span>
            </Link>

            {/* CTA — desktop */}
            <Link href="/auth/register" className="hidden sm:block">
              <span
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110 active:scale-[0.97]"
                style={{
                  background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                  boxShadow: "0 0 24px rgba(99,102,241,0.4), 0 4px 12px rgba(0,0,0,0.25)",
                }}
              >
                Get started <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            {/* Hamburger — mobile */}
            <button
              onClick={() => setMobileOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full border transition-colors sm:hidden"
              style={{ borderColor: "rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.7)", background: "rgba(255,255,255,0.05)" }}
              aria-label="Open menu"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {/* Scroll progress bar */}
        <div
          className="absolute bottom-0 left-0 h-[1.5px] transition-all duration-100"
          style={{
            width: `${progress}%`,
            background: "linear-gradient(90deg, #6366f1, #8b5cf6, #a78bfa)",
            boxShadow: "0 0 8px rgba(99,102,241,0.7)",
            opacity: scrolled ? 1 : 0,
          }}
        />
      </header>

      {/* ── Mobile full-screen overlay ────────────────────────── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[60] flex flex-col"
          style={{ background: "rgba(4,5,13,0.98)", backdropFilter: "blur(28px)", WebkitBackdropFilter: "blur(28px)" }}
        >
          {/* Decorative orb */}
          <div
            className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full"
            style={{ background: "radial-gradient(circle, rgba(99,102,241,0.18) 0%, transparent 70%)" }}
          />

          {/* Top strip */}
          <div className="flex items-center justify-between px-6 py-5">
            <HourliLogo size="sm" light />
            <button
              onClick={close}
              className="flex h-10 w-10 items-center justify-center rounded-full border transition-colors"
              style={{ borderColor: "rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.8)", background: "rgba(255,255,255,0.06)" }}
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Big links */}
          <nav className="relative z-10 flex flex-1 flex-col justify-center gap-1 px-8">
            {links.map((link, i) => (
              <a
                key={link.href}
                href={link.href}
                onClick={close}
                className="group flex items-center gap-4 rounded-2xl py-4 transition-all active:scale-[0.98]"
              >
                {/* Number badge */}
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold transition-colors group-hover:bg-indigo-500"
                  style={{ background: "rgba(99,102,241,0.15)", color: "#818cf8", fontFamily: "var(--font-syne)" }}
                >
                  0{i + 1}
                </span>
                <span
                  className="text-4xl font-black leading-none text-white transition-all group-hover:translate-x-1.5"
                  style={{ letterSpacing: "-0.045em", fontFamily: "var(--font-syne)", opacity: 0.88 }}
                >
                  {link.label}
                </span>
                <ArrowRight
                  className="ml-auto h-5 w-5 transition-all group-hover:translate-x-1"
                  style={{ color: "rgba(255,255,255,0.2)" }}
                />
              </a>
            ))}
          </nav>

          {/* Bottom CTA */}
          <div className="relative z-10 border-t px-8 py-8" style={{ borderColor: "rgba(255,255,255,0.07)" }}>
            <Link href="/auth/register" onClick={close}>
              <span
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl py-4 text-base font-semibold text-white transition-all active:scale-[0.98]"
                style={{
                  background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                  boxShadow: "0 8px 32px rgba(99,102,241,0.4)",
                }}
              >
                Get started free <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
            <Link href="/auth/login" onClick={close}>
              <span className="mt-4 block text-center text-sm" style={{ color: "rgba(255,255,255,0.32)" }}>
                Already have an account?{" "}
                <span className="font-medium" style={{ color: "rgba(255,255,255,0.65)" }}>Sign in</span>
              </span>
            </Link>
          </div>
        </div>
      )}
    </>
  )
}
