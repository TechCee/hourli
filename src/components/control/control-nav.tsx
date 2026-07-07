"use client"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ShieldCheck, LogOut, Building2, LayoutDashboard, Rocket, Users } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

export function ControlNav({ userEmail }: { userEmail: string }) {
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/control/login")
    router.refresh()
  }

  return (
    <header className="border-b border-slate-800 bg-slate-900">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20">
            <ShieldCheck className="h-4 w-4 text-indigo-400" />
          </div>
          <div>
            <span className="font-black text-white tracking-tight">hourli</span>
            <span className="ml-2 text-xs font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 rounded px-1.5 py-0.5">CONTROL</span>
          </div>
        </div>

        <nav className="hidden sm:flex items-center gap-1">
          {[
            { href: "/control", label: "Dashboard", icon: LayoutDashboard },
            { href: "/control/companies", label: "Companies", icon: Building2 },
            { href: "/control/deployments", label: "Deployments", icon: Rocket },
            { href: "/control/users", label: "Users", icon: Users },
          ].map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden sm:block text-xs text-slate-500">{userEmail}</span>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-400 hover:text-red-400 hover:bg-red-950/30 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:block">Sign out</span>
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      <div className="flex sm:hidden border-t border-slate-800 px-4 pb-3 gap-1 pt-2">
        {[
          { href: "/control", label: "Dashboard", icon: LayoutDashboard },
          { href: "/control/companies", label: "Companies", icon: Building2 },
        ].map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
      </div>
    </header>
  )
}
