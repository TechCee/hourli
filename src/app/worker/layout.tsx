import React from "react"
import { redirect } from "next/navigation"
import { Clock, History } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/shared/navbar"
import { getBrandVars } from "@/lib/brand"

export default async function WorkerLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("*, company:companies(*)")
    .eq("id", user.id)
    .single()

  if (!profile) redirect("/auth/login")
  if (profile.role === "admin") redirect("/admin")

  const navItems = [
    { href: "/worker", label: "Log Hours", icon: <Clock className="h-4 w-4" /> },
    { href: "/worker/history", label: "My History", icon: <History className="h-4 w-4" /> },
  ]

  const company = profile.company
  const brandVars = getBrandVars(company?.primary_color, company?.background_color)
  const bgColor = company?.background_color || "var(--background)"

  return (
    <div className="min-h-screen" style={{ background: bgColor, ...brandVars }}>
      <Sidebar profile={profile} company={profile.company} navItems={navItems} />
      <div className="lg:pl-[240px] pt-14 lg:pt-0">
        <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
          {children}
        </main>
      </div>
    </div>
  )
}
