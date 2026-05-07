"use client"
import Link from "next/link"
import { MailCheck } from "lucide-react"
import { HourliLogo } from "@/components/hourli-logo"

export default function ConfirmEmailPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12" style={{background: "var(--background)"}}>
      <div className="w-full max-w-sm text-center">
        <Link href="/"><HourliLogo size="lg" /></Link>
        <div className="mt-8 flex flex-col items-center gap-4 rounded-2xl border p-8 shadow-sm" style={{borderColor: "var(--border)", background: "var(--card)"}}>
          <div className="flex h-14 w-14 items-center justify-center rounded-full" style={{background: "color-mix(in oklch, var(--primary) 12%, transparent)"}}>
            <MailCheck className="h-7 w-7" style={{color: "var(--primary)"}} />
          </div>
          <h1 className="text-xl font-black" style={{color: "var(--foreground)"}}>Check your email</h1>
          <p className="text-sm leading-relaxed" style={{color: "var(--muted-foreground)"}}>
            We sent a confirmation link to your email address. Click it to activate your account, then sign in.
          </p>
          <Link
            href="/auth/login"
            className="mt-2 w-full rounded-lg py-2.5 text-sm font-semibold text-center transition-opacity hover:opacity-80"
            style={{background: "var(--primary)", color: "var(--primary-foreground)"}}
          >
            Go to sign in
          </Link>
        </div>
      </div>
    </div>
  )
}
