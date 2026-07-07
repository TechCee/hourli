"use client"
import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Menu, X, LogOut, Settings, ChevronRight } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { HourliLogo } from "@/components/hourli-logo"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { Profile, Company } from "@/lib/types"

interface SidebarProps {
  profile: Profile
  company: Company | null
  navItems: { href: string; label: string; icon: React.ReactNode }[]
}

export function Sidebar({ profile, company, navItems }: SidebarProps) {
  const router   = useRouter()
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const initials = profile.full_name
    .split(" ")
    .map(n => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/auth/login")
    router.refresh()
  }

  const isActive = (href: string) =>
    pathname === href ||
    (href !== "/admin" && href !== "/worker" && pathname.startsWith(href + "/"))

  const brandColor = company?.primary_color || "var(--primary)"

  const logoNode = company?.logo_url ? (
    <img src={company.logo_url} alt={company.name} className="h-7 w-auto object-contain" />
  ) : company?.name ? (
    <span style={{ fontFamily: "var(--font-syne)", fontWeight: 800, letterSpacing: "-0.05em", fontSize: "1.15rem", color: brandColor }}>
      {company.name}
    </span>
  ) : (
    <HourliLogo size="sm" />
  )

  /* ── Desktop sidebar content ─────────────────────────────── */
  const sidebarContent = (onClose?: () => void) => (
    <div className="flex h-full flex-col">

      {/* Top gradient accent */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-40 opacity-40"
        style={{
          background: `radial-gradient(ellipse 80% 60% at 50% 0%, color-mix(in oklch, var(--primary) 30%, transparent) 0%, transparent 100%)`,
        }}
      />

      {/* Logo area */}
      <div className="relative z-10 flex h-[68px] shrink-0 items-center justify-between border-b px-4" style={{ borderColor: "var(--border)" }}>
        <Link
          href={profile.role === "admin" ? "/admin/reports" : "/worker"}
          onClick={onClose}
          className="flex items-center gap-3"
        >
          {logoNode}
          {company?.name && !company.logo_url && (
            <span
              className="rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest"
              style={{ background: "color-mix(in oklch, var(--primary) 12%, transparent)", color: "var(--primary)" }}
            >
              workspace
            </span>
          )}
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl transition-colors"
            style={{ background: "var(--accent)", color: "var(--foreground)" }}
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Nav section */}
      <nav className="relative z-10 flex-1 overflow-y-auto p-3 pt-4">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest" style={{ color: "var(--muted-foreground)", opacity: 0.5 }}>
          Menu
        </p>

        <div className="space-y-0.5">
          {navItems.map(item => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className="group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all"
                style={active
                  ? {
                      background: "color-mix(in oklch, var(--primary) 13%, transparent)",
                      color: "var(--primary)",
                      fontWeight: 600,
                      boxShadow: "inset 0 0 0 1px color-mix(in oklch, var(--primary) 18%, transparent)",
                    }
                  : {
                      color: "var(--muted-foreground)",
                      fontWeight: 500,
                    }
                }
              >
                {/* Glowing left bar on active */}
                {active && (
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 rounded-r-full"
                    style={{
                      width: "3px",
                      height: "52%",
                      background: "var(--primary)",
                      boxShadow: "0 0 8px var(--primary)",
                    }}
                  />
                )}

                {/* Icon badge */}
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors"
                  style={active
                    ? { background: "color-mix(in oklch, var(--primary) 18%, transparent)", color: "var(--primary)" }
                    : { color: "var(--muted-foreground)" }
                  }
                >
                  {item.icon}
                </span>

                <span className="flex-1">{item.label}</span>

                {/* Chevron hint on hover / active */}
                <ChevronRight
                  className="h-3.5 w-3.5 shrink-0 transition-all"
                  style={{
                    opacity: active ? 0.6 : 0,
                    color: active ? "var(--primary)" : "var(--muted-foreground)",
                    transform: active ? "translateX(0)" : "translateX(-4px)",
                  }}
                />
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Bottom user card */}
      <div className="relative z-10 shrink-0 border-t p-3" style={{ borderColor: "var(--border)" }}>

        {/* Subtle bottom glow */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 opacity-30"
          style={{
            background: `radial-gradient(ellipse 80% 60% at 50% 100%, color-mix(in oklch, var(--primary) 25%, transparent) 0%, transparent 100%)`,
          }}
        />

        {profile.role === "admin" && (
          <Link
            href="/admin/settings"
            onClick={onClose}
            className="relative mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all hover:bg-[var(--accent)]"
            style={{ color: "var(--muted-foreground)", fontWeight: 500 }}
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg" style={{ color: "var(--muted-foreground)" }}>
              <Settings className="h-4 w-4" />
            </span>
            Settings
          </Link>
        )}

        {/* User card */}
        <div
          className="relative mt-1 flex items-center gap-3 rounded-xl p-3"
          style={{ background: "color-mix(in oklch, var(--primary) 6%, var(--accent))", border: "1px solid color-mix(in oklch, var(--primary) 12%, var(--border))" }}
        >
          {/* Avatar with gradient ring */}
          <div
            className="shrink-0 rounded-full p-[1.5px]"
            style={{ background: `linear-gradient(135deg, var(--primary), color-mix(in oklch, var(--primary) 40%, transparent))` }}
          >
            <Avatar className="h-8 w-8 block">
              <AvatarImage src={profile.avatar_url || undefined} />
              <AvatarFallback
                className="text-xs font-bold"
                style={{ background: "var(--sidebar)", color: "var(--primary)" }}
              >
                {initials}
              </AvatarFallback>
            </Avatar>
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold" style={{ color: "var(--foreground)" }}>
              {profile.full_name}
            </p>
            <span
              className="inline-block rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest"
              style={{ background: "color-mix(in oklch, var(--primary) 14%, transparent)", color: "var(--primary)" }}
            >
              {profile.role}
            </span>
          </div>

          <button
            onClick={handleSignOut}
            title="Sign out"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-red-500/10"
            style={{ color: "var(--muted-foreground)" }}
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* ── Desktop sidebar ─────────────────────────────────── */}
      <aside
        className="fixed inset-y-0 left-0 z-40 hidden w-[240px] flex-col overflow-hidden border-r lg:flex"
        style={{ background: "var(--sidebar)", borderColor: "var(--border)" }}
      >
        {sidebarContent()}
      </aside>

      {/* ── Mobile: top bar ─────────────────────────────────── */}
      <header
        className="fixed left-0 right-0 top-0 z-40 flex h-14 items-center justify-between border-b px-4 lg:hidden"
        style={{ background: "var(--card)", borderColor: "var(--border)", backdropFilter: "blur(12px)" }}
      >
        <button
          onClick={() => setMobileOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors"
          style={{ background: "var(--accent)", color: "var(--foreground)" }}
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link href={profile.role === "admin" ? "/admin/reports" : "/worker"}>
          {logoNode}
        </Link>

        {/* Avatar with ring */}
        <div
          className="rounded-full p-[1.5px]"
          style={{ background: `linear-gradient(135deg, var(--primary), color-mix(in oklch, var(--primary) 40%, transparent))` }}
        >
          <Avatar className="h-7 w-7 block">
            <AvatarImage src={profile.avatar_url || undefined} />
            <AvatarFallback
              className="text-xs font-bold"
              style={{ background: "var(--card)", color: "var(--primary)" }}
            >
              {initials}
            </AvatarFallback>
          </Avatar>
        </div>
      </header>

      {/* ── Mobile: drawer ──────────────────────────────────── */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className="animate-slide-in fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col overflow-hidden border-r lg:hidden"
            style={{ background: "var(--sidebar)", borderColor: "var(--border)" }}
          >
            {sidebarContent(() => setMobileOpen(false))}
          </aside>
        </>
      )}
    </>
  )
}

/** @deprecated use Sidebar */
export { Sidebar as Navbar }
