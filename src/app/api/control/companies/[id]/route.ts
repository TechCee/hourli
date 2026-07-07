import { NextResponse } from "next/server"
import { requireDeploymentAdmin } from "@/lib/control-auth"
import { jsonError, teardownCompany } from "../../deployments/utils"

export const dynamic = "force-dynamic"

// DELETE a company and ALL of its data (members, profiles, time entries).
export async function DELETE(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireDeploymentAdmin()
  if ("error" in auth) return auth.error
  const { user, db } = auth
  const { id } = await ctx.params

  const result = await teardownCompany(db, id, user)
  if ("error" in result) return jsonError(result.error, result.status)

  return NextResponse.json({ ok: true, removedUsers: result.removedUsers })
}
