"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  Rocket,
  Loader2,
  ExternalLink,
  Upload,
  Trash2,
  PauseCircle,
  PlayCircle,
  Building2,
  RadioTower,
  Wand2,
} from "lucide-react"
import { PLAN_LIST, planLabel } from "@/lib/tenancy"

// ── types ────────────────────────────────────────────────────────────────────
interface Deployment {
  id: string
  name: string
  subdomain: string | null
  slug: string | null
  status: "active" | "suspended"
  is_demo: boolean
  plan: string
  brand_primary: string | null
  brand_accent: string | null
  primary_color: string | null
  logo_url: string | null
  invite_code: string | null
  first_admin_email: string | null
  created_at: string
  url: string | null
}

type Msg = { tone: "ok" | "err"; text: string } | null

const DEFAULT_PRIMARY = "#6366f1"
const DEFAULT_ACCENT = "#8b5cf6"

function cleanSubdomain(v: string): string {
  return v
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split("/")[0]
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9.-]/g, "")
}

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

// ── component ────────────────────────────────────────────────────────────────
export function DeploymentsManager({
  rootDomain,
  isVercelPreview,
}: {
  rootDomain: string
  isVercelPreview: boolean
}) {
  const [deployments, setDeployments] = useState<Deployment[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<Msg>(null)

  const selected = useMemo(
    () => deployments.find((d) => d.id === selectedId) ?? null,
    [deployments, selectedId]
  )

  const stats = useMemo(() => {
    const total = deployments.length
    const active = deployments.filter((d) => d.status === "active").length
    return { total, active, suspended: total - active }
  }, [deployments])

  const loadList = useCallback(async () => {
    const res = await fetch("/api/control/deployments", { cache: "no-store" })
    const data = await res.json()
    if (res.ok) setDeployments(data.deployments ?? [])
    else setMessage({ tone: "err", text: data.error ?? "Failed to load deployments" })
  }, [])

  useEffect(() => {
    let active = true
    ;(async () => {
      const res = await fetch("/api/control/deployments", { cache: "no-store" })
      const data = await res.json()
      if (!active) return
      if (res.ok) setDeployments(data.deployments ?? [])
      else setMessage({ tone: "err", text: data.error ?? "Failed to load deployments" })
    })()
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="space-y-6">
      <div className="control-hero p-5 sm:p-6">
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(16,185,129,0.12))]" />
        <div className="relative flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-400/10 text-indigo-200">
            <Rocket className="h-6 w-6" />
          </div>
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-bold text-indigo-100">
              <RadioTower className="h-3.5 w-3.5" />
              Wildcard root: <span className="font-mono">{rootDomain}</span>
            </div>
            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">Deployment launchpad</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
              Spin up branded tenant workspaces, send the first admin invite, and manage lifecycle state from one place.
            </p>
          </div>
        </div>
      </div>

      {message && (
        <div
          className={`rounded-xl border p-4 text-sm ${
            message.tone === "ok"
              ? "border-emerald-800/50 bg-emerald-950/30 text-emerald-300"
              : "border-red-900/50 bg-red-950/30 text-red-300"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        {/* ── Left: stats + create form ───────────────────────────────── */}
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Total", value: stats.total, color: "text-white" },
              { label: "Active", value: stats.active, color: "text-emerald-400" },
              { label: "Suspended", value: stats.suspended, color: "text-amber-400" },
            ].map((s) => (
              <div
                key={s.label}
                className="control-surface rounded-3xl p-4 text-center transition-transform hover:-translate-y-1"
              >
                <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
                <p className="mt-1 text-xs font-medium text-slate-500">{s.label}</p>
              </div>
            ))}
          </div>

          <CreateForm
            rootDomain={rootDomain}
            busy={busy}
            setBusy={setBusy}
            setMessage={setMessage}
            onCreated={async (id) => {
              await loadList()
              setSelectedId(id)
            }}
          />
        </div>

        {/* ── Right: list + detail ────────────────────────────────────── */}
        <div className="space-y-6">
          <DeploymentList
            deployments={deployments}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />

          {selected ? (
            <DetailPanel
              key={selected.id}
              deployment={selected}
              isVercelPreview={isVercelPreview}
              busy={busy}
              setBusy={setBusy}
              setMessage={setMessage}
              onChanged={loadList}
              onDeleted={async () => {
                setSelectedId(null)
                await loadList()
              }}
            />
          ) : (
            <div className="control-surface rounded-3xl p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] text-indigo-300">
                  <RadioTower className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-white">Select a deployment</h2>
                  <p className="mt-1 max-w-md text-sm leading-relaxed text-slate-400">
                    Choose a workspace from the fleet list to update branding, open the tenant URL, or change lifecycle state.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── create form ──────────────────────────────────────────────────────────────
function CreateForm({
  rootDomain,
  busy,
  setBusy,
  setMessage,
  onCreated,
}: {
  rootDomain: string
  busy: boolean
  setBusy: (v: boolean) => void
  setMessage: (m: Msg) => void
  onCreated: (id: string) => Promise<void>
}) {
  const [name, setName] = useState("")
  const [subdomain, setSubdomain] = useState("")
  const [email, setEmail] = useState("")
  const [plan, setPlan] = useState<string>(PLAN_LIST[0].id)
  const [primary, setPrimary] = useState(DEFAULT_PRIMARY)
  const [accent, setAccent] = useState(DEFAULT_ACCENT)
  const [check, setCheck] = useState<
    { state: "idle" | "checking" | "ok" | "bad"; reason?: string }
  >({ state: "idle" })

  // Debounced live availability check. The synchronous "idle/checking" states
  // are set in the input handler; the effect only owns the async result.
  useEffect(() => {
    if (!subdomain) return
    let active = true
    const t = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/control/deployments/check-subdomain?subdomain=${encodeURIComponent(subdomain)}`,
          { cache: "no-store" }
        )
        const data = await res.json()
        if (!active) return
        setCheck(
          data.available
            ? { state: "ok" }
            : { state: "bad", reason: data.reason ?? "Unavailable" }
        )
      } catch {
        if (active) setCheck({ state: "bad", reason: "Check failed" })
      }
    }, 350)
    return () => {
      active = false
      clearTimeout(t)
    }
  }, [subdomain])

  function onSubdomainChange(raw: string) {
    const v = cleanSubdomain(raw)
    setSubdomain(v)
    setCheck(v ? { state: "checking" } : { state: "idle" })
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMessage(null)
    try {
      const res = await fetch("/api/control/deployments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          name,
          subdomain,
          firstAdminEmail: email,
          plan,
          brandPrimary: primary,
          brandAccent: accent,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage({ tone: "err", text: data.error ?? "Failed to provision deployment" })
        return
      }
      setMessage({
        tone: "ok",
        text: `${data.deployment.name} deployed. First admin invite sent.`,
      })
      setName("")
      setSubdomain("")
      setEmail("")
      setPlan(PLAN_LIST[0].id)
      setPrimary(DEFAULT_PRIMARY)
      setAccent(DEFAULT_ACCENT)
      setCheck({ state: "idle" })
      await onCreated(data.deployment.id)
    } finally {
      setBusy(false)
    }
  }

  const canSubmit =
    !busy && name.trim().length >= 2 && !!email && check.state === "ok"

  return (
    <form
      onSubmit={submit}
      className="control-surface space-y-4 rounded-3xl p-5"
    >
      <div className="flex items-center gap-2">
        <Wand2 className="h-4 w-4 text-indigo-400" />
        <h2 className="text-sm font-semibold text-white">New client deployment</h2>
      </div>

      <Field label="Company name">
        <input
          type="text"
          placeholder="Acme Corp"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className={inputCls}
        />
      </Field>

      <Field label="Subdomain">
        <div className="flex items-center rounded-xl border border-slate-700 bg-slate-800 focus-within:ring-2 focus-within:ring-indigo-500">
          <input
            type="text"
            placeholder="acme"
            value={subdomain}
            onChange={(e) => onSubdomainChange(e.target.value)}
            required
            className="w-full bg-transparent px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          <span className="shrink-0 pr-3 text-xs text-slate-500">.{rootDomain}</span>
        </div>
        <SubdomainStatus check={check} subdomain={subdomain} rootDomain={rootDomain} />
      </Field>

      <Field label="First admin email">
        <input
          type="email"
          placeholder="admin@acme.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className={inputCls}
        />
      </Field>

      <Field label="Plan">
        <select value={plan} onChange={(e) => setPlan(e.target.value)} className={inputCls}>
          {PLAN_LIST.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <ColorField label="Brand primary" value={primary} onChange={setPrimary} />
        <ColorField label="Brand accent" value={accent} onChange={setAccent} />
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white text-sm font-bold text-slate-950 transition-colors hover:bg-indigo-100 disabled:pointer-events-none disabled:opacity-50"
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        {busy ? "Provisioning…" : "Deploy workspace"}
      </button>
    </form>
  )
}

function SubdomainStatus({
  check,
  subdomain,
  rootDomain,
}: {
  check: { state: "idle" | "checking" | "ok" | "bad"; reason?: string }
  subdomain: string
  rootDomain: string
}) {
  if (check.state === "idle") return null
  if (check.state === "checking")
    return <p className="mt-1 text-xs text-slate-500">checking…</p>
  if (check.state === "ok")
    return (
      <p className="mt-1 text-xs text-emerald-400">
        <span className="font-mono">
          {subdomain}.{rootDomain}
        </span>{" "}
        is available
      </p>
    )
  return <p className="mt-1 text-xs text-red-400">{check.reason}</p>
}

// ── list ─────────────────────────────────────────────────────────────────────
function DeploymentList({
  deployments,
  selectedId,
  onSelect,
}: {
  deployments: Deployment[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  if (deployments.length === 0) {
    return (
      <div className="control-surface rounded-3xl py-16 text-center">
        <Building2 className="mx-auto h-10 w-10 text-slate-700 mb-3" />
        <p className="text-white font-semibold">No deployments yet</p>
        <p className="text-slate-400 text-sm mt-1">Provision your first tenant on the left.</p>
      </div>
    )
  }

  return (
    <div className="control-surface overflow-hidden rounded-3xl">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Fleet</p>
          <h2 className="mt-1 text-lg font-black text-white">Tenant workspaces</h2>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-bold text-slate-300">
          {deployments.length}
        </span>
      </div>
      <div className="divide-y divide-white/10">
      {deployments.map((d) => {
        const color = d.brand_primary ?? d.primary_color ?? DEFAULT_PRIMARY
        const isSel = d.id === selectedId
        return (
          <button
            key={d.id}
            onClick={() => onSelect(d.id)}
            className={`group flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
              isSel ? "bg-white/[0.09] shadow-[inset_4px_0_0_rgba(129,140,248,0.95)]" : "hover:bg-white/[0.05]"
            }`}
          >
            {d.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={d.logo_url}
                alt=""
                className="h-9 w-9 rounded-xl object-cover shrink-0 bg-slate-800"
              />
            ) : (
              <div
                className="h-9 w-9 rounded-xl flex items-center justify-center text-white font-black shrink-0"
                style={{ background: color }}
              >
                {d.name[0]?.toUpperCase() ?? "?"}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-white truncate">{d.name}</span>
                {d.is_demo && (
                  <span className="text-[10px] font-bold uppercase text-indigo-300 bg-indigo-500/10 rounded px-1.5 py-0.5">
                    Demo
                  </span>
                )}
              </div>
              <p className="truncate font-mono text-xs text-slate-400">{d.subdomain}</p>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full ${d.status === "active" ? "bg-emerald-400" : "bg-amber-400"}`}
                  style={{ width: d.status === "active" ? "100%" : "42%" }}
                />
              </div>
            </div>
            <div className="shrink-0 text-right">
              <StatusPill status={d.status} />
              <p className="mt-1 text-[11px] text-slate-500">{planLabel(d.plan)}</p>
            </div>
          </button>
        )
      })}
      </div>
    </div>
  )
}

function StatusPill({ status }: { status: "active" | "suspended" }) {
  return status === "active" ? (
    <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 rounded-full px-2 py-0.5">
      Active
    </span>
  ) : (
    <span className="text-[11px] font-semibold text-amber-400 bg-amber-500/10 rounded-full px-2 py-0.5">
      Suspended
    </span>
  )
}

// ── detail panel ─────────────────────────────────────────────────────────────
function DetailPanel({
  deployment,
  isVercelPreview,
  busy,
  setBusy,
  setMessage,
  onChanged,
  onDeleted,
}: {
  deployment: Deployment
  isVercelPreview: boolean
  busy: boolean
  setBusy: (v: boolean) => void
  setMessage: (m: Msg) => void
  onChanged: () => Promise<void>
  onDeleted: () => Promise<void>
}) {
  const d = deployment
  const fileRef = useRef<HTMLInputElement>(null)

  const patch = useCallback(
    async (body: Record<string, unknown>, okText?: string) => {
      setBusy(true)
      setMessage(null)
      try {
        const res = await fetch(`/api/control/deployments/${d.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify(body),
        })
        const data = await res.json()
        if (!res.ok) {
          setMessage({ tone: "err", text: data.error ?? "Update failed" })
          return
        }
        if (okText) setMessage({ tone: "ok", text: okText })
        await onChanged()
      } finally {
        setBusy(false)
      }
    },
    [d.id, onChanged, setBusy, setMessage]
  )

  async function uploadLogo(file: File) {
    setBusy(true)
    setMessage(null)
    try {
      const fd = new FormData()
      fd.append("logo", file)
      const res = await fetch(`/api/control/deployments/${d.id}/logo`, {
        method: "POST",
        cache: "no-store",
        body: fd,
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage({ tone: "err", text: data.error ?? "Logo upload failed" })
        return
      }
      setMessage({ tone: "ok", text: "Logo updated." })
      await onChanged()
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (
      !window.confirm(
        `Delete ${d.name}? This permanently removes the workspace and ALL of its tenant data. This cannot be undone.`
      )
    )
      return
    setBusy(true)
    setMessage(null)
    try {
      const res = await fetch(`/api/control/deployments/${d.id}`, {
        method: "DELETE",
        cache: "no-store",
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage({ tone: "err", text: data.error ?? "Delete failed" })
        return
      }
      setMessage({ tone: "ok", text: `${d.name} deleted.` })
      await onDeleted()
    } finally {
      setBusy(false)
    }
  }

  const suspended = d.status === "suspended"

  return (
    <div className="control-surface space-y-5 rounded-3xl p-5">
      {/* header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-white truncate">{d.name}</h2>
            <StatusPill status={d.status} />
          </div>
          <p className="text-xs text-slate-400 font-mono">{d.subdomain}</p>
        </div>
        {isVercelPreview ? (
          <span className="shrink-0 text-[11px] text-amber-400 text-right max-w-[9rem]">
            requires wildcard custom domain
          </span>
        ) : (
          d.url && (
            <a
              href={d.url}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300"
            >
              Open workspace <ExternalLink className="h-3 w-3" />
            </a>
          )
        )}
      </div>

      {/* plan + status */}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Plan">
          <select
            value={d.plan}
            disabled={busy}
            onChange={(e) => patch({ plan: e.target.value }, "Plan updated.")}
            className={inputCls}
          >
            {PLAN_LIST.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Status">
          <select
            value={d.status}
            disabled={busy}
            onChange={(e) => patch({ status: e.target.value })}
            className={inputCls}
          >
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </Field>
      </div>

      {/* brand colours */}
      <div className="grid grid-cols-2 gap-3">
        <ColorField
          key={`primary-${d.brand_primary ?? d.primary_color ?? DEFAULT_PRIMARY}`}
          label="Brand primary"
          value={d.brand_primary ?? d.primary_color ?? DEFAULT_PRIMARY}
          disabled={busy}
          onCommit={(v) => patch({ brandPrimary: v }, "Brand updated.")}
        />
        <ColorField
          key={`accent-${d.brand_accent ?? DEFAULT_ACCENT}`}
          label="Brand accent"
          value={d.brand_accent ?? DEFAULT_ACCENT}
          disabled={busy}
          onCommit={(v) => patch({ brandAccent: v }, "Brand updated.")}
        />
      </div>

      {/* logo upload */}
      <Field label="Logo">
        <div className="flex items-center gap-3">
          {d.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={d.logo_url} alt="" className="h-10 w-10 rounded-xl object-cover bg-slate-800" />
          ) : (
            <div className="h-10 w-10 rounded-xl bg-slate-800 flex items-center justify-center text-slate-600 text-xs">
              none
            </div>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) uploadLogo(f)
              e.target.value = ""
            }}
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 text-sm font-medium px-3 py-2 transition-colors disabled:opacity-50"
          >
            <Upload className="h-4 w-4" />
            Upload logo
          </button>
        </div>
      </Field>

      {/* actions */}
      <div className="flex items-center gap-3 pt-1">
        <button
          type="button"
          disabled={busy}
          onClick={() => patch({ status: suspended ? "active" : "suspended" }, suspended ? "Workspace resumed." : "Workspace suspended.")}
          className={`flex items-center gap-2 rounded-xl text-sm font-semibold px-3 py-2 transition-colors disabled:opacity-50 ${
            suspended
              ? "bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30"
              : "bg-amber-600/20 text-amber-300 hover:bg-amber-600/30"
          }`}
        >
          {suspended ? <PlayCircle className="h-4 w-4" /> : <PauseCircle className="h-4 w-4" />}
          {suspended ? "Resume" : "Suspend"}
        </button>
        <button
          type="button"
          disabled={busy || d.is_demo}
          title={d.is_demo ? "Demo deployments cannot be deleted" : undefined}
          onClick={remove}
          className="flex items-center gap-2 rounded-xl bg-red-600/20 text-red-300 hover:bg-red-600/30 text-sm font-semibold px-3 py-2 transition-colors disabled:opacity-40 disabled:pointer-events-none ml-auto"
        >
          <Trash2 className="h-4 w-4" />
          Delete
        </button>
      </div>

      <p className="text-[11px] text-slate-600">
        Invite code <span className="font-mono text-slate-400">{d.invite_code}</span> · created{" "}
        {fmtDate(d.created_at)}
      </p>
    </div>
  )
}

// ── small shared bits ────────────────────────────────────────────────────────
const inputCls =
  "w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all disabled:opacity-50"

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-slate-300">{label}</label>
      {children}
    </div>
  )
}

/**
 * Colour picker. In "create" mode use `onChange` (live value). In "detail" mode
 * pass `onCommit` to PATCH when the picker closes / hex is confirmed.
 */
function ColorField({
  label,
  value,
  onChange,
  onCommit,
  disabled,
}: {
  label: string
  value: string
  onChange?: (v: string) => void
  onCommit?: (v: string) => void
  disabled?: boolean
}) {
  // Controlled (create form) mirrors the parent's `value` directly. Commit mode
  // (detail panel) tracks an uncontrolled draft and PATCHes on blur; the call
  // site keys this component on `value` so a saved change remounts it fresh —
  // no prop→state syncing effect needed.
  const controlled = !!onChange
  const [draft, setDraft] = useState(value)
  const shown = controlled ? value : draft

  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-slate-300">{label}</label>
      <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-2 py-1.5">
        <input
          type="color"
          value={shown}
          disabled={disabled}
          onChange={(e) => {
            if (controlled) onChange!(e.target.value)
            else setDraft(e.target.value)
          }}
          onBlur={() => {
            if (onCommit && draft.toLowerCase() !== value.toLowerCase()) onCommit(draft)
          }}
          className="h-7 w-7 rounded-md border-0 cursor-pointer bg-transparent disabled:opacity-50"
        />
        <span className="text-xs font-mono text-slate-400">{shown}</span>
      </div>
    </div>
  )
}
