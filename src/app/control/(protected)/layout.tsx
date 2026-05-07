import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ControlNav } from "@/components/control/control-nav"

export const metadata = { title: "Hourli Control Panel" }

export default async function ControlLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect("/control/login")

  const { data: sa } = await supabase
    .from("superadmins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle()

  if (!sa) redirect("/control/login")

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <ControlNav userEmail={user.email || ""} />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  )
}
