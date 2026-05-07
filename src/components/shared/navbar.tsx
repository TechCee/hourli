"use client"
import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Menu, X, LogOut, Settings } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { HourliLogo } from "@/components/hourli-logo"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { Profile, Company } from "@/lib/types"
import { cn } from "@/lib/utils"

interface SidebarProps {
  profile: Profile
  company: Company | null
  navItems: { href: string; label: string; icon: React.ReactNode }[]
}

export function Sidebar({ profile, company, navItems }: SidebarProps) {
  const router = useRouter()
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

  const brandColor = company?.primary_color || "var(--primary)"

  const logoNode = company?.logo_url ? (
    <img src={company.logo_url} alt={company.name} className="h-7 w-auto object-contain" />
  ) : company?.name ? (
    <span style={{ fontFamily: "var(--font-syne)", fontWeight: 800, letterSpacing: "-0.05em", fontSize: "1.2rem", color: brandColor }}>
      {company.name}
    </span>
  ) : (
    <HourliLogo size="sm" />
  )

  const navContent = (
    <>
      {/* Logo */}
      <div className="h-[60px] flex items-center px-5 border-b shrink-0" style={{ borderColor: "var(--border)" }}>
        <Link href={profile.role === "admin" ? "/admin" : "/worker"} onClick={() => setMobileOpen(false)}>
          {logoNode}
        </Link>
      </div>

      {/* Nav items */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map(item => {
          const isActive = pathname === item.href || (item.href !== "/admin" && item.href !== "/worker" && pathname.startsWith(item.href + "/"))
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                isActive
                  ? "shadow-sm"
                  : "hover:bg-[var(--accent)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
              style={isActive ? { background: "var(--primary)", color: "var(--primary-foreground)" } : {}}
            >
              {item.icon}
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div className="p-3 border-t shrink-0" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-3 px-2 py-2 rounded-xl mb-1">
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarImage src={profile.avatar_url || undefined} />
            <AvatarFallback
              className="text-xs font-bold"
              style={{ background: "color-mix(in oklch, var(--primary) 18%, transparent)", color: "var(--primary)" }}
            >
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold truncate" style={{ color: "var(--foreground)" }}>{profile.full_name}</p>
            <p className="text-xs capitalize truncate" style={{ color: "var(--muted-foreground)" }}>{profile.role}</p>
          </div>
        </div>
        {profile.role === "admin" && (
          <Link
            href="/admin/settings"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium w-full transition-colors hover:bg-[var(--accent)]"
            style={{ color: "var(--muted-foreground)" }}
          >
            <Settings className="h-4 w-4" />
            Settings
          </Link>
        )}
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium w-full transition-colors hover:bg-[var(--accent)]"
          style={{ color: "var(--destructive)" }}
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* ── Desktop sidebar ─────────────────────────────────── */}
      <aside
        className="fixed inset-y-0 left-0 z-40 hidden lg:flex w-[240px] flex-col border-r"
        style={{ background: "var(--sidebar)", borderColor: "var(--border)" }}
      >
        {navContent}
      </aside>

      {/* ── Mobile: top bar ─────────────────────────────────── */}
      <header
        className="lg:hidden fixed top-0 left-0 right-0 z-40 h-14 flex items-center justify-between px-4 border-b"
        style={{ background: "var(--card)", borderColor: "var(--border)" }}
      >
        <button
          onClick={() => setMobileOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors hover:bg-[var(--accent)]"
        >
          <Menu className="h-5 w-5" style={{ color: "var(--foreground)" }} />
        </button>

        <Link href={profile.role === "admin" ? "/admin" : "/worker"}>
          {logoNode}
        </Link>

        <Avatar className="h-8 w-8">
          <AvatarImage src={profile.avatar_url || undefined} />
          <AvatarFallback
            className="text-xs font-bold"
            style={{ background: "color-mix(in oklch, var(--primary) 18%, transparent)", color: "var(--primary)" }}
          >
            {initials}
          </AvatarFallback>
        </Avatar>
      </header>

      {/* ── Mobile: drawer overlay ──────────────────────────── */}
      {mobileOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className="lg:hidden fixed inset-y-0 left-0 z-50 w-[280px] flex flex-col border-r"
            style={{ background: "var(--sidebar)", borderColor: "var(--border)" }}
          >
            <div className="h-14 flex items-center justify-between px-4 border-b" style={{ borderColor: "var(--border)" }}>
              {logoNode}
              <button
                onClick={() => setMobileOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[var(--accent)]"
              >
                <X className="h-5 w-5" style={{ color: "var(--foreground)" }} />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
              {navItems.map(item => {
                const isActive = pathname === item.href || (item.href !== "/admin" && item.href !== "/worker" && pathname.startsWith(item.href + "/"))
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all",
                      isActive ? "" : "hover:bg-[var(--accent)] text-[var(--muted-foreground)]"
                    )}
                    style={isActive ? { background: "var(--primary)", color: "var(--primary-foreground)" } : {}}
                  >
                    {item.icon}
                    {item.label}
                  </Link>
                )
              })}
            </nav>
            <div className="p-3 border-t" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center gap-3 px-2 py-2 mb-1">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs font-bold" style={{ background: "color-mix(in oklch, var(--primary) 18%, transparent)", color: "var(--primary)" }}>
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate" style={{ color: "var(--foreground)" }}>{profile.full_name}</p>
                  <p className="text-xs capitalize" style={{ color: "var(--muted-foreground)" }}>{profile.role}</p>
                </div>
              </div>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium w-full hover:bg-[var(--accent)]"
                style={{ color: "var(--destructive)" }}
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </aside>
        </>
      )}
    </>
  )
}

/** @deprecated use Sidebar */
export { Sidebar as Navbar }
