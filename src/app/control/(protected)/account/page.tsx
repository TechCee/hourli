import { KeyRound, ShieldCheck } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { ControlPasswordForm } from "@/components/control/control-password-form"

export default async function ControlAccountPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const email = user?.email ?? ""

  return (
    <div className="space-y-6">
      <div className="control-hero p-5 sm:p-6">
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(129,140,248,0.14))]" />
        <div className="relative">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-bold text-indigo-100">
            <ShieldCheck className="h-3.5 w-3.5" />
            Platform administrator
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">Account security</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
            Manage the password for your Control Centre administrator account.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <ControlPasswordForm email={email} />

        <div className="control-surface rounded-3xl p-5 sm:p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
            <KeyRound className="h-6 w-6" />
          </div>
          <h2 className="mt-5 text-lg font-black text-white">Recovery access</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            If you lose access later, use the forgot-password link on the Control Centre login page. Reset links only sign you into Control Centre if this email is still authorised as a platform administrator.
          </p>
        </div>
      </div>
    </div>
  )
}
