import React from "react"
import { redirect } from "next/navigation"
import { LayoutDashboard, Users, BarChart3, Settings } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/shared/navbar"
import { getBrandVars } from "@/lib/brand"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("*, company:companies(*)")
    .eq("id", user.id)
    .single()

  if (!profile || profile.role !== "admin") redirect("/worker")

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
    { href: "/admin/users", label: "Team", icon: <Users className="h-4 w-4" /> },
    { href: "/admin/reports", label: "Reports", icon: <BarChart3 className="h-4 w-4" /> },
    { href: "/admin/settings", label: "Settings", icon: <Settings className="h-4 w-4" /> },
  ]

  const company = profile.company
  const brandVars = getBrandVars(company?.primary_color, company?.background_color)
  const bgColor = company?.background_color || "var(--background)"

  return (
    <div className="min-h-screen" style={{ background: bgColor, ...brandVars }}>
      <Sidebar profile={profile} company={profile.company} navItems={navItems} />
      <div className="lg:pl-[240px] pt-14 lg:pt-0">
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}
