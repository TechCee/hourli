import Link from "next/link"
import { SearchX } from "lucide-react"

export const metadata = { title: "Workspace not found" }

export default function WorkspaceNotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-6 text-center">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
        <SearchX className="h-8 w-8 text-indigo-400" />
      </div>
      <h1 className="text-2xl font-black text-white">Workspace not found</h1>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        There&apos;s no Hourli workspace at this address. Double-check the link, or
        contact your administrator for the correct workspace URL.
      </p>
      <Link
        href="/contact"
        className="mt-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors"
      >
        Get in touch
      </Link>
    </div>
  )
}
