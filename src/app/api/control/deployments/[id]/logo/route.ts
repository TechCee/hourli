import { NextResponse } from "next/server"
import { requireDeploymentAdmin } from "@/lib/control-auth"
import { jsonError, logDeploymentEvent } from "../../utils"

export const dynamic = "force-dynamic"

const BUCKET = "branding"
const MAX_BYTES = 2 * 1024 * 1024 // 2MB
const ALLOWED = new Set(["image/png", "image/jpeg", "image/webp", "image/svg+xml"])

const EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
}

// POST multipart logo upload → public branding bucket → set logo_url
export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireDeploymentAdmin()
  if ("error" in auth) return auth.error
  const { user, db } = auth
  const { id } = await ctx.params

  const { data: org } = await db.from("companies").select("id").eq("id", id).maybeSingle()
  if (!org) return jsonError("Deployment not found", 404)

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return jsonError("Expected multipart form data", 400)
  }

  const file = form.get("logo") ?? form.get("file")
  if (!(file instanceof File)) return jsonError("No logo file provided", 400)
  if (file.size > MAX_BYTES) return jsonError("Logo must be 2MB or smaller", 400)
  if (!ALLOWED.has(file.type)) return jsonError("Logo must be PNG, JPEG, WEBP or SVG", 400)

  const ext = EXT[file.type] ?? "png"
  const path = `${id}/logo-${Date.now()}.${ext}`
  const bytes = new Uint8Array(await file.arrayBuffer())

  const { error: uploadError } = await db.storage.from(BUCKET).upload(path, bytes, {
    contentType: file.type,
    upsert: true,
  })
  if (uploadError) return jsonError(`Upload failed: ${uploadError.message}`, 500)

  const { data: pub } = db.storage.from(BUCKET).getPublicUrl(path)
  const logoUrl = pub.publicUrl

  const { data: updated, error: updateError } = await db
    .from("companies")
    .update({ logo_url: logoUrl })
    .eq("id", id)
    .select("id, logo_url")
    .single()
  if (updateError || !updated) {
    return jsonError(updateError?.message ?? "Failed to save logo URL", 500)
  }

  await logDeploymentEvent(db, {
    organisationId: id,
    action: "update",
    actorId: user.id,
    actorEmail: user.email,
    metadata: { logo_url: logoUrl },
  })

  return NextResponse.json({ logoUrl })
}
