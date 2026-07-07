"use client"
import { useState, useRef } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Loader2, Check, Copy, RefreshCw, AlertTriangle, Upload, ImageIcon } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Company } from "@/lib/types"

/* ─── Colour presets ──────────────────────────────────── */

const BRAND_COLORS = [
  "#6366f1", "#8b5cf6", "#ec4899", "#ef4444",
  "#f59e0b", "#10b981", "#06b6d4", "#3b82f6",
  "#1e293b", "#64748b",
]

const BG_COLORS = [
  { label: "Default",     value: "",        swatch: "linear-gradient(135deg, #fff 50%, #f1f5f9 50%)" },
  { label: "White",       value: "#ffffff",  swatch: "#ffffff" },
  { label: "Warm white",  value: "#fafaf8",  swatch: "#fafaf8" },
  { label: "Slate",       value: "#f8fafc",  swatch: "#f8fafc" },
  { label: "Violet",      value: "#f5f3ff",  swatch: "#f5f3ff" },
  { label: "Sky",         value: "#f0f9ff",  swatch: "#f0f9ff" },
  { label: "Mint",        value: "#f0fdf4",  swatch: "#f0fdf4" },
  { label: "Amber",       value: "#fffbeb",  swatch: "#fffbeb" },
  { label: "Dark",        value: "#0f172a",  swatch: "#0f172a" },
]

function generateCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

function validateLogoFile(file: File): string | null {
  if (file.size > 2 * 1024 * 1024) return "File must be under 2 MB"
  const allowed = ["image/png", "image/jpeg", "image/svg+xml", "image/webp"]
  if (!allowed.includes(file.type)) return "PNG, JPG, SVG or WebP only"
  return null
}

/* ─── Live preview ────────────────────────────────────── */

function BrandPreview({
  logoPreview, companyName, primaryColor, backgroundColor,
}: { logoPreview: string; companyName: string; primaryColor: string; backgroundColor: string }) {
  const bg = backgroundColor || "var(--background)"
  const sidebar = backgroundColor || "var(--sidebar)"

  return (
    <div className="overflow-hidden rounded-xl border" style={{ borderColor: "var(--border)" }}>
      <p className="border-b px-3 py-2 text-[10px] font-semibold uppercase tracking-wider"
        style={{ borderColor: "var(--border)", background: "var(--muted)", color: "var(--muted-foreground)" }}>
        Live preview
      </p>
      <div className="flex h-36" style={{ background: bg }}>
        {/* Mini sidebar */}
        <div className="flex w-24 shrink-0 flex-col gap-0.5 border-r p-2.5"
          style={{ background: sidebar, borderColor: "rgba(0,0,0,0.08)" }}>
          <div className="mb-2.5 flex items-center gap-1">
            {logoPreview && !logoPreview.startsWith("blob:invalid") ? (
              <Image src={logoPreview} width={48} height={20} unoptimized className="h-5 w-auto object-contain" alt="" />
            ) : (
              <span className="text-xs font-black leading-none truncate" style={{ color: primaryColor, fontFamily: "var(--font-syne)", letterSpacing: "-0.04em" }}>
                {companyName || "Company"}
              </span>
            )}
          </div>
          {["Dashboard", "Team", "Reports"].map((item, i) => (
            <div key={item} className="rounded-md px-1.5 py-1 text-[9px] font-medium"
              style={i === 0
                ? { background: primaryColor, color: "#fff" }
                : { color: "rgba(0,0,0,0.35)" }}>
              {item}
            </div>
          ))}
        </div>
        {/* Mini content */}
        <div className="flex-1 p-3">
          <p className="mb-2 text-[9px] font-semibold uppercase tracking-wider" style={{ color: "rgba(0,0,0,0.35)" }}>Dashboard</p>
          <div className="mb-2.5 grid grid-cols-2 gap-1.5">
            {[{ v: "84h", l: "Hours" }, { v: "12", l: "Team" }].map(s => (
              <div key={s.l} className="rounded-lg border p-1.5" style={{ background: "rgba(255,255,255,0.7)", borderColor: "rgba(0,0,0,0.08)" }}>
                <p className="text-[11px] font-black leading-none" style={{ color: primaryColor }}>{s.v}</p>
                <p className="mt-0.5 text-[8px]" style={{ color: "rgba(0,0,0,0.4)" }}>{s.l}</p>
              </div>
            ))}
          </div>
          <div className="inline-flex items-center rounded-lg px-2 py-1 text-[9px] font-semibold text-white"
            style={{ background: primaryColor }}>
            Export PDF
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Main component ──────────────────────────────────── */

export function SettingsForm({ company }: { company: Company | null }) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [companyName, setCompanyName]       = useState(company?.name || "")
  const [primaryColor, setPrimaryColor]     = useState(company?.primary_color || "#6366f1")
  const [backgroundColor, setBackgroundColor] = useState(company?.background_color || "")
  const [logoFile, setLogoFile]             = useState<File | null>(null)
  const [logoPreview, setLogoPreview]       = useState<string>(company?.logo_url || "")
  const [isDragging, setIsDragging]         = useState(false)
  const [logoError, setLogoError]           = useState("")
  const [inviteCode, setInviteCode]         = useState(company?.invite_code || "")
  const [saving, setSaving]                 = useState(false)
  const [saved, setSaved]                   = useState(false)
  const [error, setError]                   = useState("")
  const [copied, setCopied]                 = useState(false)
  const [regenerating, setRegenerating]     = useState(false)
  const [confirmRegenerate, setConfirmRegenerate] = useState(false)

  /* ── Logo helpers ──────────────────────────────────── */

  function handleLogoFile(file: File) {
    const err = validateLogoFile(file)
    if (err) { setLogoError(err); return }
    setLogoError("")
    setLogoFile(file)
    setLogoPreview(URL.createObjectURL(file))
  }

  function removeLogo() {
    setLogoFile(null)
    setLogoPreview("")
    setLogoError("")
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleLogoFile(file)
  }

  /* ── Save ─────────────────────────────────────────── */

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!company) return
    setSaving(true)
    setError("")
    setSaved(false)

    const supabase = createClient()
    let finalLogoUrl: string | null = logoPreview || null

    // Upload new file if one was selected
    if (logoFile) {
      const ext = logoFile.name.split(".").pop() || "png"
      const path = `${company.id}/logo.${Date.now()}.${ext}`
      const { error: uploadErr } = await supabase.storage
        .from("company-logos")
        .upload(path, logoFile, { upsert: true, contentType: logoFile.type })

      if (uploadErr) {
        setError(`Logo upload failed: ${uploadErr.message}. Make sure the "company-logos" storage bucket exists (see setup SQL).`)
        setSaving(false)
        return
      }

      const { data: { publicUrl } } = supabase.storage.from("company-logos").getPublicUrl(path)
      finalLogoUrl = publicUrl
      setLogoFile(null)
      setLogoPreview(publicUrl)
    } else if (!logoPreview) {
      finalLogoUrl = null
    }

    const { error: updateError } = await supabase
      .from("companies")
      .update({
        name: companyName,
        primary_color: primaryColor,
        background_color: backgroundColor || null,
        logo_url: finalLogoUrl,
      })
      .eq("id", company.id)

    if (updateError) {
      const msg = updateError.message || ""
      if (msg.includes("background_color") || msg.includes("column")) {
        setError("Database needs a one-time migration. Run this in your Supabase SQL Editor:\n\nALTER TABLE public.companies ADD COLUMN IF NOT EXISTS background_color text;")
      } else {
        setError(msg || "Failed to save settings. Please try again.")
      }
    } else {
      setSaved(true)
      router.refresh()
      setTimeout(() => setSaved(false), 3000)
    }
    setSaving(false)
  }

  /* ── Invite code ──────────────────────────────────── */

  async function handleRegenerateCode() {
    if (!confirmRegenerate) { setConfirmRegenerate(true); return }
    setRegenerating(true)
    setConfirmRegenerate(false)
    const newCode = generateCode()
    const supabase = createClient()
    const { error: err } = await supabase.from("companies").update({ invite_code: newCode }).eq("id", company!.id)
    if (!err) setInviteCode(newCode)
    setRegenerating(false)
  }

  function copyInviteCode() {
    navigator.clipboard.writeText(inviteCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  /* ── Render ───────────────────────────────────────── */

  return (
    <div className="max-w-4xl space-y-8">
      <div className="app-hero rounded-3xl p-5 sm:p-6">
        <div className="relative z-10">
          <h1 className="text-3xl font-black sm:text-4xl" style={{ color: "var(--foreground)", letterSpacing: "-0.04em" }}>Settings</h1>
          <p className="mt-2 max-w-2xl text-sm" style={{ color: "var(--muted-foreground)" }}>Shape how your workspace feels for the team: branding, invite access, and the visual system workers see every day.</p>
        </div>
      </div>

      {/* ── Invite code ───────────────────────────────── */}
      <div className="app-surface rounded-3xl p-5 sm:p-6">
        <h2 className="text-sm font-bold" style={{ color: "var(--foreground)" }}>Team invite code</h2>
        <p className="mt-0.5 text-sm" style={{ color: "var(--muted-foreground)" }}>Share this code with workers so they can join your workspace.</p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex-1 rounded-2xl border py-4 text-center text-xl font-black tracking-[0.25em] sm:text-2xl"
            style={{ borderColor: "var(--border)", background: "var(--muted)", color: "var(--primary)", fontFamily: "var(--font-mono)" }}>
            {inviteCode || "—"}
          </div>
          <button onClick={copyInviteCode}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl border px-4 py-3 text-sm font-bold transition-colors hover:bg-[var(--accent)]"
            style={{ borderColor: "var(--border)", color: "var(--foreground)", background: "var(--card)" }}>
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>

        <div className="mt-4">
          {confirmRegenerate ? (
            <div className="rounded-xl border p-3 flex flex-col sm:flex-row sm:items-center gap-3"
              style={{ borderColor: "color-mix(in oklch, var(--destructive) 30%, transparent)", background: "color-mix(in oklch, var(--destructive) 5%, transparent)" }}>
              <div className="flex items-start gap-2 flex-1">
                <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" style={{ color: "var(--destructive)" }} />
                <p className="text-xs" style={{ color: "var(--destructive)" }}>
                  <strong>Old code stops working immediately.</strong> Existing workers are unaffected, but no one can sign up with the old code.
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button size="sm" variant="outline" onClick={() => setConfirmRegenerate(false)}>Cancel</Button>
                <Button size="sm" variant="destructive" onClick={handleRegenerateCode} disabled={regenerating}>
                  {regenerating && <Loader2 className="mr-1 h-3 w-3 animate-spin" />}
                  Regenerate
                </Button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={handleRegenerateCode}
              className="flex items-center gap-2 text-sm font-medium transition-colors hover:text-[var(--foreground)]"
              style={{ color: "var(--muted-foreground)" }}>
              <RefreshCw className="h-4 w-4" />
              Generate new invite code
            </button>
          )}
        </div>
      </div>

      {/* ── Branding ──────────────────────────────────── */}
      <form onSubmit={handleSave}>
        <div className="app-surface space-y-7 rounded-3xl p-5 sm:p-6">
          <div>
            <h2 className="text-sm font-bold" style={{ color: "var(--foreground)" }}>Branding</h2>
            <p className="mt-0.5 text-sm" style={{ color: "var(--muted-foreground)" }}>
              Customise how Hourli looks for your team. Changes apply immediately after saving.
            </p>
          </div>

          {/* Company name */}
          <div className="space-y-1.5">
            <Label htmlFor="companyName">Company name</Label>
            <Input id="companyName" value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder="Acme Corp" required />
          </div>

          {/* Logo upload */}
          <div className="space-y-2">
            <Label>Company logo</Label>
            <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>
              PNG, JPG, SVG or WebP · Max 2 MB · Appears in the sidebar instead of your company name.
            </p>

            {logoPreview ? (
              /* Preview */
              <div className="flex flex-col gap-4 rounded-3xl border p-4 sm:flex-row sm:items-center" style={{ borderColor: "var(--border)", background: "var(--muted)" }}>
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border overflow-hidden"
                  style={{ borderColor: "var(--border)", background: "var(--card)" }}>
                  <Image
                    src={logoPreview}
                    alt="Logo preview"
                    width={64}
                    height={64}
                    unoptimized
                    className="h-full w-full object-contain p-2"
                    onError={() => setLogoPreview("")}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  {logoFile ? (
                    <>
                      <p className="text-sm font-medium truncate" style={{ color: "var(--foreground)" }}>{logoFile.name}</p>
                      <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                        {(logoFile.size / 1024).toFixed(0)} KB · Will upload on save
                      </p>
                    </>
                  ) : (
                    <p className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Current logo</p>
                  )}
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => fileInputRef.current?.click()}
                    className="rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-[var(--accent)]"
                    style={{ borderColor: "var(--border)", color: "var(--foreground)" }}>
                    Replace
                  </button>
                  <button type="button" onClick={removeLogo}
                    className="rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-[var(--accent)]"
                    style={{ borderColor: "var(--border)", color: "var(--destructive)" }}>
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              /* Drop zone */
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className="cursor-pointer rounded-3xl border-2 border-dashed p-8 text-center transition-all"
                style={{
                  borderColor: isDragging ? "var(--primary)" : "var(--border)",
                  background: isDragging ? "color-mix(in oklch, var(--primary) 5%, transparent)" : "var(--muted)",
                }}
              >
                <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{ background: "var(--secondary)" }}>
                  {isDragging
                    ? <Upload className="h-5 w-5" style={{ color: "var(--primary)" }} />
                    : <ImageIcon className="h-5 w-5" style={{ color: "var(--muted-foreground)" }} />
                  }
                </div>
                <p className="text-sm font-medium" style={{ color: "var(--foreground)" }}>
                  {isDragging ? "Drop to upload" : "Click to upload or drag & drop"}
                </p>
                <p className="mt-1 text-xs" style={{ color: "var(--muted-foreground)" }}>PNG, JPG, SVG, WebP up to 2 MB</p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/svg+xml,image/webp"
              className="hidden"
              onChange={e => { const f = e.target.files?.[0]; if (f) handleLogoFile(f); e.target.value = "" }}
            />
            {logoError && <p className="text-xs" style={{ color: "var(--destructive)" }}>{logoError}</p>}
          </div>

          {/* Brand colour */}
          <div className="space-y-3">
            <Label>Brand colour</Label>
            <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>Used for buttons, links, active nav items, and highlights.</p>
            <div className="flex flex-wrap items-center gap-2">
              {BRAND_COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setPrimaryColor(color)}
                  className="h-8 w-8 rounded-full border-2 transition-all hover:scale-110 flex items-center justify-center"
                  style={{
                    background: color,
                    borderColor: "transparent",
                    boxShadow: primaryColor === color ? `0 0 0 2px var(--background), 0 0 0 4px ${color}` : "none",
                  }}
                >
                  {primaryColor === color && <Check className="h-3.5 w-3.5 text-white" />}
                </button>
              ))}
              <div className="flex items-center gap-2 rounded-lg border px-2 py-1" style={{ borderColor: "var(--border)" }}>
                <input
                  type="color"
                  value={primaryColor}
                  onChange={e => setPrimaryColor(e.target.value)}
                  className="h-6 w-6 rounded cursor-pointer border-0 bg-transparent p-0"
                />
                <span className="text-xs font-mono" style={{ color: "var(--muted-foreground)" }}>{primaryColor}</span>
              </div>
            </div>
          </div>

          {/* Background colour */}
          <div className="space-y-3">
            <Label>App background</Label>
            <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>
              Sets the page background colour for your team&apos;s app. Leave as default to use the system theme.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {BG_COLORS.map(({ label, value, swatch }) => (
                <button
                  key={label}
                  type="button"
                  title={label}
                  onClick={() => setBackgroundColor(value)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all hover:scale-110"
                  style={{
                    background: swatch,
                    borderColor: "transparent",
                    boxShadow: backgroundColor === value
                      ? `0 0 0 2px var(--background), 0 0 0 4px var(--primary)`
                      : "0 0 0 1px var(--border)",
                  }}
                >
                  {backgroundColor === value && (
                    <Check className="h-3.5 w-3.5" style={{ color: value === "#0f172a" ? "white" : "var(--foreground)" }} />
                  )}
                </button>
              ))}
              <div className="flex items-center gap-2 rounded-lg border px-2 py-1" style={{ borderColor: "var(--border)" }}>
                <input
                  type="color"
                  value={backgroundColor || "#ffffff"}
                  onChange={e => setBackgroundColor(e.target.value)}
                  className="h-6 w-6 rounded cursor-pointer border-0 bg-transparent p-0"
                />
                <span className="text-xs font-mono" style={{ color: "var(--muted-foreground)" }}>
                  {backgroundColor || "default"}
                </span>
              </div>
            </div>
          </div>

          {/* Live preview */}
          <BrandPreview
            logoPreview={logoPreview}
            companyName={companyName}
            primaryColor={primaryColor}
            backgroundColor={backgroundColor}
          />

          {/* Error */}
          {error && (
            <div className="rounded-xl p-3 text-sm whitespace-pre-wrap font-mono" style={{ background: "color-mix(in oklch, var(--destructive) 10%, transparent)", color: "var(--destructive)" }}>
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={saving || !company}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold shadow-lg transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60 sm:w-auto"
            style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            {saving
              ? <Loader2 className="h-4 w-4 animate-spin" />
              : saved
              ? <Check className="h-4 w-4" />
              : null}
            {saving ? "Saving…" : saved ? "Saved!" : "Save settings"}
          </button>
        </div>
      </form>
    </div>
  )
}
