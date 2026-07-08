"use client"

import { useState } from "react"
import { Eye, EyeOff, KeyRound, Loader2, ShieldCheck } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

export function ControlPasswordForm({ email }: { email: string }) {
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPasswords, setShowPasswords] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.")
      return
    }
    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.")
      return
    }
    if (currentPassword === newPassword) {
      setError("Choose a new password that is different from your current password.")
      return
    }

    setLoading(true)
    const supabase = createClient()

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password: currentPassword,
    })
    if (signInError) {
      setError("Current password is incorrect.")
      setLoading(false)
      return
    }

    const { error: updateError } = await supabase.auth.updateUser({ password: newPassword })
    if (updateError) {
      setError(updateError.message || "Could not update your password.")
      setLoading(false)
      return
    }

    setCurrentPassword("")
    setNewPassword("")
    setConfirmPassword("")
    setSuccess("Password updated.")
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="control-surface rounded-3xl p-5 sm:p-6">
      <div className="mb-6 flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-400/10 text-indigo-300">
          <KeyRound className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-lg font-black text-white">Change password</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-400">
            Confirm your current password before setting a new one for {email}.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <PasswordField
          id="current-password"
          label="Current password"
          value={currentPassword}
          onChange={setCurrentPassword}
          autoComplete="current-password"
          show={showPasswords}
        />
        <PasswordField
          id="new-password"
          label="New password"
          value={newPassword}
          onChange={setNewPassword}
          autoComplete="new-password"
          show={showPasswords}
        />
        <PasswordField
          id="confirm-password"
          label="Confirm new password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
          show={showPasswords}
        />
      </div>

      <button
        type="button"
        onClick={() => setShowPasswords((v) => !v)}
        className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/[0.08] hover:text-white"
      >
        {showPasswords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
        {showPasswords ? "Hide passwords" : "Show passwords"}
      </button>

      {error && (
        <div className="mt-5 rounded-2xl border border-red-900/50 bg-red-950/40 p-3 text-sm text-red-300">
          {error}
        </div>
      )}
      {success && (
        <div className="mt-5 flex items-center gap-2 rounded-2xl border border-emerald-800/50 bg-emerald-950/30 p-3 text-sm text-emerald-300">
          <ShieldCheck className="h-4 w-4" />
          {success}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white text-sm font-bold text-slate-950 transition-all hover:bg-indigo-100 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
        Update password
      </button>
    </form>
  )
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  show,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  autoComplete: string
  show: boolean
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-slate-300">
        {label}
      </label>
      <input
        id={id}
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        autoComplete={autoComplete}
        className="w-full rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none transition-all placeholder:text-slate-600 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
      />
    </div>
  )
}
