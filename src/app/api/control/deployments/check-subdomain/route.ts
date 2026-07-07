import { NextResponse } from "next/server"
import { requireDeploymentAdmin } from "@/lib/control-auth"
import { checkSubdomainAvailable, normalizeSubdomain } from "../utils"

export const dynamic = "force-dynamic"

// GET ?subdomain=&exceptOrgId= → { available, reason }
export async function GET(request: Request) {
  const auth = await requireDeploymentAdmin()
  if ("error" in auth) return auth.error
  const { db } = auth

  const { searchParams } = new URL(request.url)
  const subdomain = normalizeSubdomain(searchParams.get("subdomain") ?? "")
  const exceptOrgId = searchParams.get("exceptOrgId") ?? undefined

  const result = await checkSubdomainAvailable(db, subdomain, exceptOrgId)
  return NextResponse.json({ available: result.ok, reason: result.reason ?? null })
}
