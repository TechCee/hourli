"use client"
import { useState } from "react"
import { Loader2, CheckCircle2, Plus, Minus, Timer, Clock3, Sparkles } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import type { TimeEntry } from "@/lib/types"

type ExistingTimeEntry = Pick<TimeEntry, "id" | "hours" | "description" | "project">

interface LogHoursFormProps {
  userId: string
  companyId: string
  fullName: string
  existingEntry: ExistingTimeEntry | null
}

const quickPicks = [4, 6, 7.5, 8, 9, 10]
const taskPicks = ["Site work", "Admin", "Travel", "Training"]
const notePicks = ["Completed planned work", "Client meeting", "Follow-up needed"]
type TimeMode = "quick" | "custom"

function decimalToTimeParts(value: string | number | null | undefined) {
  const parsed = typeof value === "number" ? value : parseFloat(value || "")
  const totalMinutes = Number.isFinite(parsed) ? Math.round(parsed * 60) : 480
  return {
    hours: Math.floor(totalMinutes / 60).toString(),
    minutes: (totalMinutes % 60).toString(),
  }
}

function timePartsToDecimal(hours: string, minutes: string) {
  const h = parseInt(hours || "0", 10)
  const m = parseInt(minutes || "0", 10)
  const totalMinutes = Math.max(0, h * 60 + m)
  return Number((totalMinutes / 60).toFixed(2))
}

function formatTimePreview(totalHours: number) {
  const totalMinutes = Math.round(totalHours * 60)
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  if (h > 0 && m > 0) return `${h}h ${m}m`
  if (h > 0) return `${h}h`
  return `${m}m`
}

export function LogHoursForm({ userId, companyId, fullName, existingEntry }: LogHoursFormProps) {
  const today = new Date().toISOString().split("T")[0]
  const initialHours = existingEntry?.hours?.toString() || "8"
  const initialCustomTime = decimalToTimeParts(initialHours)
  const [date, setDate] = useState(today)
  const [hours, setHours] = useState(initialHours)
  const [timeMode, setTimeMode] = useState<TimeMode>("quick")
  const [customHours, setCustomHours] = useState(initialCustomTime.hours)
  const [customMinutes, setCustomMinutes] = useState(initialCustomTime.minutes)
  const [description, setDescription] = useState(existingEntry?.description || "")
  const [project, setProject] = useState(existingEntry?.project || "")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")

  function adjustHours(delta: number) {
    const current = parseFloat(hours) || 0
    const next = Math.max(0.5, Math.min(24, current + delta))
    setHours(next % 1 === 0 ? next.toString() : next.toFixed(1))
  }

  function setQuickHours(next: string) {
    setHours(next)
    const parts = decimalToTimeParts(next)
    setCustomHours(parts.hours)
    setCustomMinutes(parts.minutes)
  }

  function switchTimeMode(next: TimeMode) {
    if (next === "custom") {
      const parts = decimalToTimeParts(hours)
      setCustomHours(parts.hours)
      setCustomMinutes(parts.minutes)
    }
    setTimeMode(next)
  }

  function updateCustomTime(nextHours: string, nextMinutes: string) {
    const normalizedMinutes = Math.min(59, Math.max(0, parseInt(nextMinutes || "0", 10) || 0))
    const normalizedHours = Math.min(24, Math.max(0, parseInt(nextHours || "0", 10) || 0))
    const minutesString = nextMinutes === "" ? "" : normalizedMinutes.toString()
    const hoursString = nextHours === "" ? "" : normalizedHours.toString()
    setCustomHours(hoursString)
    setCustomMinutes(minutesString)
    setHours(timePartsToDecimal(hoursString, minutesString).toString())
  }

  function applyNote(note: string) {
    setDescription(current => {
      const trimmed = current.trim()
      if (!trimmed) return note
      if (trimmed.includes(note)) return current
      return `${trimmed}. ${note}`
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const hoursNum = parseFloat(hours)
    if (isNaN(hoursNum) || hoursNum <= 0 || hoursNum > 24) {
      setError("Please enter a valid time between 1 minute and 24 hours")
      setLoading(false)
      return
    }

    const supabase = createClient()
    const payload = {
      user_id: userId,
      company_id: companyId,
      date,
      hours: hoursNum,
      description: description.trim(),
      project: project.trim() || null,
    }

    const { error: dbError } = existingEntry && date === today
      ? await supabase.from("time_entries").update(payload).eq("id", existingEntry.id)
      : await supabase.from("time_entries").insert(payload)

    if (dbError) {
      setError(dbError.code === "23505"
        ? "You've already logged hours for this date. Choose a different date or update your existing entry."
        : dbError.message)
    } else {
      setSuccess(true)
      setTimeout(() => setSuccess(false), 4000)
    }
    setLoading(false)
  }

  const greeting = getGreeting(fullName)
  const displayHours = parseFloat(hours) || 0
  const isUpdating = !!(existingEntry && date === today)
  const timePreview = formatTimePreview(displayHours)

  return (
    <div className="space-y-8">
      <div className="app-hero rounded-3xl p-5 sm:p-6">
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold" style={{ background: "color-mix(in oklch, var(--primary) 14%, transparent)", color: "var(--primary)" }}>
              <Sparkles className="h-3.5 w-3.5" />
              Today&apos;s log
            </div>
            <h1 className="text-3xl font-black sm:text-4xl" style={{ color: "var(--foreground)", letterSpacing: "-0.04em" }}>{greeting}</h1>
            <p className="mt-2 text-sm" style={{ color: "var(--muted-foreground)" }}>
              {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
            </p>
          </div>
          <div className="rounded-2xl border px-4 py-3 text-left sm:text-right" style={{ borderColor: "color-mix(in oklch, var(--primary) 18%, var(--border))", background: "color-mix(in oklch, var(--card) 78%, transparent)" }}>
            <p className="text-xs font-semibold" style={{ color: "var(--muted-foreground)" }}>Ready to save</p>
            <p className="mt-1 text-2xl font-black" style={{ color: "var(--primary)" }}>{timePreview}</p>
          </div>
        </div>
      </div>

      {/* Success banner */}
      {success && (
        <div className="rounded-2xl p-4 flex items-center gap-3" style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)" }}>
          <CheckCircle2 className="h-5 w-5 shrink-0" style={{ color: "#10b981" }} />
          <div>
            <p className="font-semibold text-sm" style={{ color: "#10b981" }}>Hours logged!</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>Your entry has been saved successfully.</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="app-surface rounded-3xl p-4 sm:p-6 space-y-6">
        {/* Date */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Date</label>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            max={today}
            required
            className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-[var(--ring)]"
            style={{ borderColor: "var(--input)", background: "var(--background)", color: "var(--foreground)" }}
          />
        </div>

        {/* Hours — hero element */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Hours worked</label>
            {isUpdating && (
              <span className="rounded-lg px-2 py-0.5 text-xs font-semibold" style={{ background: "color-mix(in oklch, var(--primary) 12%, transparent)", color: "var(--primary)" }}>
                Updating today&apos;s entry
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 rounded-2xl border p-1" style={{ borderColor: "var(--border)", background: "color-mix(in oklch, var(--muted) 70%, var(--card))" }}>
            {([
              { value: "quick", label: "Quick hours", icon: Clock3 },
              { value: "custom", label: "Custom time", icon: Timer },
            ] as const).map(option => {
              const Icon = option.icon
              const selected = timeMode === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => switchTimeMode(option.value)}
                  className="flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition-all"
                  style={{
                    background: selected ? "var(--primary)" : "transparent",
                    color: selected ? "var(--primary-foreground)" : "var(--muted-foreground)",
                  }}
                  aria-pressed={selected}
                >
                  <Icon className="h-4 w-4" />
                  {option.label}
                </button>
              )
            })}
          </div>

          {timeMode === "quick" ? (
            <>
              {/* Big number display */}
              <div className="relative overflow-hidden rounded-3xl border-2" style={{ borderColor: "color-mix(in oklch, var(--primary) 30%, var(--border))", background: "linear-gradient(135deg, color-mix(in oklch, var(--primary) 8%, var(--background)), var(--card))" }}>
                <div className="flex items-center gap-0">
                  <button
                    type="button"
                    onClick={() => adjustHours(-0.5)}
                    className="flex h-24 w-14 shrink-0 items-center justify-center transition-colors hover:bg-[var(--accent)] active:scale-95 sm:w-16"
                    style={{ color: "var(--muted-foreground)" }}
                  >
                    <Minus className="h-5 w-5" />
                  </button>

                  <div className="flex-1 flex flex-col items-center justify-center py-6">
                    <div className="flex items-baseline gap-2">
                      <input
                        type="number"
                        min="0.5"
                        max="24"
                        step="0.5"
                        value={hours}
                        onChange={e => setQuickHours(e.target.value)}
                        required
                        className="w-24 bg-transparent text-center text-5xl font-black outline-none appearance-none sm:text-6xl"
                        style={{ color: "var(--primary)", letterSpacing: "-0.04em" }}
                      />
                      <span className="text-xl font-semibold" style={{ color: "color-mix(in oklch, var(--primary) 60%, transparent)" }}>hrs</span>
                    </div>
                    {displayHours >= 8 && (
                      <p className="text-xs mt-1" style={{ color: "var(--muted-foreground)" }}>
                        {displayHours >= 12 ? "Long day — great work!" : "Full day logged"}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => adjustHours(0.5)}
                    className="flex h-24 w-14 shrink-0 items-center justify-center transition-colors hover:bg-[var(--accent)] active:scale-95 sm:w-16"
                    style={{ color: "var(--muted-foreground)" }}
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Quick picks */}
              <div className="flex flex-wrap gap-2">
                {quickPicks.map(h => {
                  const isSelected = hours === h.toString()
                  return (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setQuickHours(h.toString())}
                      className="app-card-hover rounded-2xl px-3 py-2 text-sm font-semibold border transition-all"
                      style={{
                        borderColor: isSelected ? "var(--primary)" : "var(--border)",
                        background: isSelected ? "color-mix(in oklch, var(--primary) 12%, transparent)" : "var(--card)",
                        color: isSelected ? "var(--primary)" : "var(--muted-foreground)",
                      }}
                    >
                      {h}h
                    </button>
                  )
                })}
              </div>
            </>
          ) : (
            <div className="rounded-3xl border-2 p-4 sm:p-5" style={{ borderColor: "color-mix(in oklch, var(--primary) 30%, var(--border))", background: "linear-gradient(135deg, color-mix(in oklch, var(--primary) 8%, var(--background)), var(--card))" }}>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold" style={{ color: "var(--muted-foreground)" }}>Hours</label>
                  <input
                    type="number"
                    min="0"
                    max="24"
                    inputMode="numeric"
                    value={customHours}
                    onChange={e => updateCustomTime(e.target.value, customMinutes)}
                    className="w-full rounded-2xl border px-4 py-4 text-center text-3xl font-black outline-none transition-all focus:ring-2 focus:ring-[var(--ring)]"
                    style={{ borderColor: "var(--input)", background: "var(--background)", color: "var(--primary)" }}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold" style={{ color: "var(--muted-foreground)" }}>Minutes</label>
                  <input
                    type="number"
                    min="0"
                    max="59"
                    inputMode="numeric"
                    value={customMinutes}
                    onChange={e => updateCustomTime(customHours, e.target.value)}
                    className="w-full rounded-2xl border px-4 py-4 text-center text-3xl font-black outline-none transition-all focus:ring-2 focus:ring-[var(--ring)]"
                    style={{ borderColor: "var(--input)", background: "var(--background)", color: "var(--primary)" }}
                  />
                </div>
              </div>
              <div className="mt-3 flex items-center justify-center gap-2 text-sm font-semibold" style={{ color: "var(--muted-foreground)" }}>
                <Timer className="h-4 w-4" />
                {displayHours > 0 ? `${timePreview} will be logged` : "Enter the time spent on this task"}
              </div>
            </div>
          )}
        </div>

        {/* Project */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Project / Task <span style={{ color: "var(--muted-foreground)", fontWeight: 400 }}>(optional)</span></label>
          <input
            placeholder="e.g. Website redesign"
            value={project}
            onChange={e => setProject(e.target.value)}
            className="w-full rounded-2xl border px-4 py-3.5 text-sm outline-none transition-all focus:ring-2 focus:ring-[var(--ring)]"
            style={{ borderColor: "var(--input)", background: "var(--background)", color: "var(--foreground)" }}
          />
          <div className="flex flex-wrap gap-2 pt-1">
            {taskPicks.map(task => (
              <button
                key={task}
                type="button"
                onClick={() => setProject(task)}
                className="rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-[var(--accent)]"
                style={{
                  borderColor: project === task ? "var(--primary)" : "var(--border)",
                  color: project === task ? "var(--primary)" : "var(--muted-foreground)",
                  background: project === task ? "color-mix(in oklch, var(--primary) 10%, transparent)" : "transparent",
                }}
              >
                {task}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Description <span style={{ color: "var(--muted-foreground)", fontWeight: 400 }}>(optional)</span></label>
          <textarea
            placeholder="What did you work on?"
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={3}
            className="w-full rounded-2xl border px-4 py-3.5 text-sm outline-none transition-all focus:ring-2 focus:ring-[var(--ring)] resize-none"
            style={{ borderColor: "var(--input)", background: "var(--background)", color: "var(--foreground)" }}
          />
          <div className="flex flex-wrap gap-2 pt-1">
            {notePicks.map(note => (
              <button
                key={note}
                type="button"
                onClick={() => applyNote(note)}
                className="rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-[var(--accent)]"
                style={{ borderColor: "var(--border)", color: "var(--muted-foreground)" }}
              >
                {note}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-xl p-3 text-sm" style={{ background: "color-mix(in oklch, var(--destructive) 10%, transparent)", color: "var(--destructive)" }}>
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-base font-bold shadow-lg transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none"
          style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
        >
          {loading
            ? <Loader2 className="h-4 w-4 animate-spin" />
            : <CheckCircle2 className="h-4 w-4" />
          }
          {isUpdating ? "Update entry" : "Log hours"}
        </button>
      </form>
    </div>
  )
}

function getGreeting(name: string): string {
  const hour = new Date().getHours()
  const first = name.split(" ")[0]
  if (hour < 12) return `Good morning, ${first}`
  if (hour < 17) return `Good afternoon, ${first}`
  return `Good evening, ${first}`
}
