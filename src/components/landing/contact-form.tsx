"use client"
import { useState } from "react"
import { ArrowRight, CheckCircle } from "lucide-react"
import type React from "react"

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle")
  const [form, setForm] = useState({ name: "", email: "", company: "", message: "" })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus("loading")
    await new Promise(r => setTimeout(r, 1200))
    setStatus("success")
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div
          className="mb-6 flex h-20 w-20 items-center justify-center rounded-full"
          style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.25)" }}
        >
          <CheckCircle className="h-9 w-9" style={{ color: "#6366f1" }} />
        </div>
        <h3
          className="text-2xl font-bold"
          style={{ color: "var(--foreground)", fontFamily: "var(--font-syne)" }}
        >
          Message received
        </h3>
        <p className="mt-3" style={{ color: "var(--muted-foreground)" }}>
          We'll be in touch within one business day.
        </p>
      </div>
    )
  }

  const inputStyle: React.CSSProperties = {
    borderColor: "var(--border)",
    background: "var(--background)",
    color: "var(--foreground)",
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            className="mb-2 block text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--muted-foreground)" }}
          >
            Your name
          </label>
          <input
            required
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="Alex Johnson"
            className="w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition-colors"
            style={inputStyle}
          />
        </div>
        <div>
          <label
            className="mb-2 block text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--muted-foreground)" }}
          >
            Work email
          </label>
          <input
            required
            type="email"
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            placeholder="alex@company.com"
            className="w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition-colors"
            style={inputStyle}
          />
        </div>
      </div>

      <div>
        <label
          className="mb-2 block text-xs font-semibold uppercase tracking-wider"
          style={{ color: "var(--muted-foreground)" }}
        >
          Company <span style={{ color: "var(--border)" }}>(optional)</span>
        </label>
        <input
          value={form.company}
          onChange={e => setForm(f => ({ ...f, company: e.target.value }))}
          placeholder="Acme Inc."
          className="w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition-colors"
          style={inputStyle}
        />
      </div>

      <div>
        <label
          className="mb-2 block text-xs font-semibold uppercase tracking-wider"
          style={{ color: "var(--muted-foreground)" }}
        >
          Message
        </label>
        <textarea
          required
          rows={5}
          value={form.message}
          onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
          placeholder="Tell us about your team and what you're looking for…"
          className="w-full resize-none rounded-xl border px-4 py-3.5 text-sm outline-none transition-colors"
          style={inputStyle}
        />
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl py-4 text-sm font-semibold text-white transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
        style={{
          background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
          boxShadow: "0 8px 24px rgba(99,102,241,0.3)",
        }}
      >
        {status === "loading" ? (
          <>
            <span className="animate-spin-slow h-4 w-4 rounded-full border-2 border-white/30 border-t-white" />
            Sending…
          </>
        ) : (
          <>
            Send message <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  )
}
