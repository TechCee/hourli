"use client"
import { usePathname, useRouter } from "next/navigation"
import Link from "next/link"
import { LogOut, Building2, LayoutDashboard, Rocket, Users, Sparkles, Activity, KeyRound } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { HourliLogo } from "@/components/hourli-logo"

export function ControlNav({ userEmail }: { userEmail: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const navItems = [
    { href: "/control", label: "Dashboard", icon: LayoutDashboard },
    { href: "/control/companies", label: "Companies", icon: Building2 },
    { href: "/control/deployments", label: "Deployments", icon: Rocket },
    { href: "/control/users", label: "Users", icon: Users },
    { href: "/control/account", label: "Account", icon: KeyRound },
  ]

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/control/login")
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/82 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <HourliLogo size="sm" light />
              <span className="inline-flex items-center gap-1 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-2 py-0.5 text-[10px] font-bold text-indigo-200">
                <Sparkles className="h-3 w-3" />
                CONTROL
              </span>
            </div>
            <div className="mt-1 hidden items-center gap-2 text-xs text-slate-500 sm:flex">
              <Activity className="h-3 w-3 text-emerald-400" />
              <span>Platform operations centre</span>
            </div>
          </div>
        </div>

        <nav className="hidden items-center gap-1 rounded-2xl border border-white/10 bg-white/[0.04] p-1 lg:flex">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href
            return (
            <Link
              key={href}
              href={href}
              className={`relative flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${active ? "bg-white text-slate-950 shadow-lg shadow-white/10" : "text-slate-400 hover:bg-white/10 hover:text-white"}`}
            >
              <Icon className="h-4 w-4" />
              {label}
              {active && <span className="absolute inset-x-4 -bottom-1 h-0.5 rounded-full bg-indigo-400" />}
            </Link>
          )})}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden min-w-0 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 sm:block">
            <p className="max-w-[190px] truncate text-xs font-semibold text-slate-300">{userEmail}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-slate-400 transition-colors hover:bg-red-950/40 hover:text-red-300"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:block">Sign out</span>
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      <div className="flex gap-2 overflow-x-auto border-t border-white/10 px-4 pb-3 pt-2 lg:hidden">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
          <Link
            key={href}
            href={href}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${active ? "bg-white text-slate-950" : "bg-white/[0.04] text-slate-400 hover:text-white"}`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        )})}
      </div>
    </header>
  )
}
