import Link from "next/link"
import { Mail } from "lucide-react"

export const metadata = { title: "Contact — Hourli" }

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-6 text-center">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
        <Mail className="h-8 w-8 text-indigo-400" />
      </div>
      <h1 className="text-2xl font-black text-white">Talk to us about Hourli</h1>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        Hourli workspaces are invite-only. To start a new workspace or get access
        to an existing one, get in touch and we&apos;ll set you up.
      </p>
      <a
        href="mailto:hello@hourli.app"
        className="mt-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors"
      >
        hello@hourli.app
      </a>
      <Link href="/" className="mt-4 text-xs text-slate-500 hover:text-slate-300">
        ← Back to home
      </Link>
    </div>
  )
}
