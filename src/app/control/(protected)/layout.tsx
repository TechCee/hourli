import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { isPlatformAdminUser } from "@/lib/control-auth"
import { ControlNav } from "@/components/control/control-nav"

export const metadata = { title: "Hourli Control Panel" }

export default async function ControlLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect("/control/login")
  if (!(await isPlatformAdminUser(supabase, user))) redirect("/control/login?denied=1")

  return (
    <div className="control-page-bg min-h-screen text-slate-100">
      <ControlNav userEmail={user.email || ""} />
      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
        {children}
      </main>
    </div>
  )
}
