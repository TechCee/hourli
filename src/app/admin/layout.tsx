import React from "react"
import { redirect } from "next/navigation"
import { Users, BarChart3, Settings } from "lucide-react"
import { Sidebar } from "@/components/shared/navbar"
import { getBrandVars } from "@/lib/brand"
import { getProfile } from "@/lib/auth"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // getProfile enforces the host↔org binding (wrong_workspace / suspended / etc.)
  const { profile } = await getProfile()

  if (profile.role !== "admin") redirect("/worker")

  const navItems = [
    { href: "/admin/reports", label: "Reports", icon: <BarChart3 className="h-4 w-4" /> },
    { href: "/admin/users", label: "Team", icon: <Users className="h-4 w-4" /> },
    { href: "/admin/settings", label: "Settings", icon: <Settings className="h-4 w-4" /> },
  ]

  const company = profile.company
  const brandVars = getBrandVars(company?.primary_color, company?.background_color)
  const bgColor = company?.background_color || "var(--background)"

  return (
    <div className="app-page min-h-screen" style={{ background: bgColor, ...brandVars }}>
      <Sidebar profile={profile} company={profile.company} navItems={navItems} />
      <div className="app-shell-content pt-14 lg:pt-0">
        <main className="relative mx-auto max-w-7xl px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  )
}
