"use client"

import { useEffect, useMemo, useState, type ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ChevronsRight,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { HourliLogo } from "@/components/hourli-logo"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { Profile, Company } from "@/lib/types"

interface SidebarProps {
  profile: Profile
  company: Company | null
  navItems: { href: string; label: string; icon: ReactNode }[]
}

const expandedWidth = "268px"
const collapsedWidth = "84px"

export function Sidebar({ profile, company, navItems }: SidebarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    setCollapsed(window.localStorage.getItem("hourli-sidebar-collapsed") === "true")
  }, [])

  useEffect(() => {
    const width = collapsed ? collapsedWidth : expandedWidth
    document.documentElement.style.setProperty("--app-sidebar-width", width)
    window.localStorage.setItem("hourli-sidebar-collapsed", collapsed ? "true" : "false")
  }, [collapsed])

  const initials = useMemo(
    () =>
      profile.full_name
        .split(" ")
        .map(n => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2),
    [profile.full_name]
  )

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/auth/login")
    router.refresh()
  }

  const isActive = (href: string) =>
    pathname === href ||
    (href !== "/admin" && href !== "/worker" && pathname.startsWith(href + "/"))

  const homeHref = profile.role === "admin" ? "/admin/reports" : "/worker"
  const roleLabel = profile.role === "admin" ? "Admin workspace" : "Worker workspace"
  const companyName = company?.name || "Hourli"

  const brandMark = company?.logo_url ? (
    <Image
      src={company.logo_url}
      alt={companyName}
      width={36}
      height={36}
      unoptimized
      className="h-9 w-9 rounded-lg object-cover"
    />
  ) : (
    <div
      className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-black uppercase"
      style={{
        background: "color-mix(in oklch, var(--primary) 13%, var(--card))",
        color: "var(--primary)",
        border: "1px solid color-mix(in oklch, var(--primary) 18%, var(--border))",
      }}
    >
      {companyName.slice(0, 1)}
    </div>
  )

  const renderWorkspaceBrand = (compact: boolean, closeMobile?: () => void) => (
    <Link
      href={homeHref}
      className="group flex min-w-0 items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-[var(--accent)]"
      title={compact ? companyName : undefined}
      onClick={closeMobile}
    >
      {brandMark}
      {!compact && (
        <div className="min-w-0 flex-1">
          {company?.name ? (
            <p className="truncate text-sm font-black" style={{ color: "var(--foreground)" }}>
              {company.name}
            </p>
          ) : (
            <HourliLogo size="sm" />
          )}
          <p className="truncate text-[11px] font-medium" style={{ color: "var(--muted-foreground)" }}>
            {roleLabel}
          </p>
        </div>
      )}
    </Link>
  )

  const nav = (compact: boolean, closeMobile?: () => void) => (
    <nav className="flex-1 overflow-y-auto px-3 py-4">
      {!compact && (
        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--muted-foreground)" }}>
          Navigation
        </p>
      )}

      <div className="space-y-1">
        {navItems.map(item => {
          const active = isActive(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMobile}
              title={compact ? item.label : undefined}
              className="group relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-all hover:bg-[var(--accent)]"
              style={{
                justifyContent: compact ? "center" : "flex-start",
                background: active
                  ? "color-mix(in oklch, var(--primary) 12%, var(--card))"
                  : "transparent",
                color: active ? "var(--primary)" : "var(--muted-foreground)",
                boxShadow: active
                  ? "inset 0 0 0 1px color-mix(in oklch, var(--primary) 16%, var(--border))"
                  : "none",
              }}
            >
              {active && (
                <span
                  className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full"
                  style={{ background: "var(--primary)" }}
                />
              )}
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors"
                style={{
                  background: active
                    ? "color-mix(in oklch, var(--primary) 14%, transparent)"
                    : "transparent",
                  color: active ? "var(--primary)" : "var(--muted-foreground)",
                }}
              >
                {item.icon}
              </span>
              {!compact && <span className="min-w-0 flex-1 truncate">{item.label}</span>}
              {!compact && active && <ChevronsRight className="h-3.5 w-3.5 opacity-60" />}
            </Link>
          )
        })}
      </div>
    </nav>
  )

  const renderUserPanel = (compact: boolean) => (
    <div className="border-t p-3" style={{ borderColor: "var(--border)" }}>
      <div
        className={`flex rounded-xl p-2 ${compact ? "flex-col items-center gap-2" : "items-center gap-3"}`}
        style={{
          background: compact ? "transparent" : "color-mix(in oklch, var(--card) 70%, var(--accent))",
          border: compact ? "1px solid transparent" : "1px solid var(--border)",
        }}
      >
        <Avatar className="h-9 w-9 shrink-0">
          <AvatarImage src={profile.avatar_url || undefined} />
          <AvatarFallback
            className="text-xs font-bold"
            style={{ background: "var(--accent)", color: "var(--primary)" }}
          >
            {initials}
          </AvatarFallback>
        </Avatar>

        {!compact && (
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold" style={{ color: "var(--foreground)" }}>
              {profile.full_name}
            </p>
            <p className="truncate text-xs capitalize" style={{ color: "var(--muted-foreground)" }}>
              {profile.role}
            </p>
          </div>
        )}

        <button
          onClick={handleSignOut}
          title="Sign out"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-red-500/10 hover:text-red-500"
          style={{ color: "var(--muted-foreground)" }}
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </div>
  )

  const desktopSidebar = (
    <aside
      className="fixed inset-y-0 left-0 z-40 hidden flex-col border-r transition-[width] duration-200 ease-out lg:flex"
      style={{
        width: collapsed ? collapsedWidth : expandedWidth,
        background: "color-mix(in oklch, var(--sidebar) 92%, var(--background))",
        borderColor: "var(--border)",
      }}
    >
      <div className="flex h-full flex-col">
        <div className="flex h-[76px] shrink-0 items-center gap-2 border-b px-3" style={{ borderColor: "var(--border)" }}>
          {!collapsed && <div className="min-w-0 flex-1">{renderWorkspaceBrand(false)}</div>}
          <button
            type="button"
            onClick={() => setCollapsed(v => !v)}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="mx-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-[var(--accent)]"
            style={{ color: "var(--muted-foreground)" }}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        {nav(collapsed)}

        {!collapsed && (
          <div className="mx-3 mb-2 rounded-xl border px-3 py-2" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ background: "var(--primary)" }} />
              <p className="truncate text-xs font-semibold" style={{ color: "var(--foreground)" }}>
                {companyName}
              </p>
            </div>
            <p className="mt-1 truncate text-[11px]" style={{ color: "var(--muted-foreground)" }}>
              {roleLabel}
            </p>
          </div>
        )}

        {renderUserPanel(collapsed)}
      </div>
    </aside>
  )

  return (
    <>
      {desktopSidebar}

      <header
        className="fixed left-0 right-0 top-0 z-40 flex h-14 items-center justify-between border-b px-4 lg:hidden"
        style={{ background: "color-mix(in oklch, var(--card) 92%, transparent)", borderColor: "var(--border)", backdropFilter: "blur(14px)" }}
      >
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors hover:bg-[var(--accent)]"
          style={{ color: "var(--foreground)" }}
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link href={homeHref} className="min-w-0 max-w-[55vw] truncate">
          {company?.name ? (
            <span className="text-sm font-black" style={{ color: "var(--foreground)" }}>{company.name}</span>
          ) : (
            <HourliLogo size="sm" />
          )}
        </Link>

        <Avatar className="h-8 w-8">
          <AvatarImage src={profile.avatar_url || undefined} />
          <AvatarFallback className="text-xs font-bold" style={{ background: "var(--accent)", color: "var(--primary)" }}>
            {initials}
          </AvatarFallback>
        </Avatar>
      </header>

      {mobileOpen && (
        <>
          <button
            type="button"
            aria-label="Close navigation"
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className="animate-slide-in fixed inset-y-0 left-0 z-50 flex w-[300px] flex-col border-r lg:hidden"
            style={{ background: "var(--sidebar)", borderColor: "var(--border)" }}
          >
            <div className="flex h-[76px] shrink-0 items-center gap-2 border-b px-3" style={{ borderColor: "var(--border)" }}>
              <div className="min-w-0 flex-1">{renderWorkspaceBrand(false, () => setMobileOpen(false))}</div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-[var(--accent)]"
                style={{ color: "var(--foreground)" }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {nav(false, () => setMobileOpen(false))}
            <div className="mx-3 mb-2 rounded-xl border px-3 py-2" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ background: "var(--primary)" }} />
                <p className="truncate text-xs font-semibold" style={{ color: "var(--foreground)" }}>{companyName}</p>
              </div>
              <p className="mt-1 truncate text-[11px]" style={{ color: "var(--muted-foreground)" }}>{roleLabel}</p>
            </div>
            {renderUserPanel(false)}
          </aside>
        </>
      )}

      <nav
        className="fixed bottom-3 left-3 right-3 z-40 grid gap-1 rounded-3xl border p-1.5 shadow-2xl lg:hidden"
        style={{
          gridTemplateColumns: `repeat(${Math.min(navItems.length, 4)}, minmax(0, 1fr))`,
          background: "color-mix(in oklch, var(--card) 88%, transparent)",
          borderColor: "var(--border)",
          backdropFilter: "blur(18px)",
        }}
      >
        {navItems.slice(0, 4).map(item => {
          const active = isActive(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl px-2 text-[11px] font-bold transition-colors"
              style={{
                background: active ? "var(--primary)" : "transparent",
                color: active ? "var(--primary-foreground)" : "var(--muted-foreground)",
              }}
            >
              <span className="[&_svg]:h-4 [&_svg]:w-4">{item.icon}</span>
              <span className="max-w-full truncate">{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </>
  )
}

/** @deprecated use Sidebar */
export { Sidebar as Navbar }
