import { headers } from "next/headers"
import { rootDomain } from "@/lib/tenancy"
import { DeploymentsManager } from "@/components/control/deployments-manager"

export const metadata = { title: "Deployments — Hourli Control" }

export default async function DeploymentsPage() {
  const host = (await headers()).get("host")
  const root = rootDomain(host)
  const isVercelPreview = (host ?? "").split(":")[0].endsWith(".vercel.app")

  return <DeploymentsManager rootDomain={root} isVercelPreview={isVercelPreview} />
}
