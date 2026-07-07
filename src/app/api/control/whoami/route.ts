import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { isPlatformAdminUser } from "@/lib/control-auth"

export const dynamic = "force-dynamic"

// Lets the control login page tell whether the signed-in user is a platform
// admin without exposing 401/403 (unlike the guarded API routes).
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ admin: false })
  const admin = await isPlatformAdminUser(supabase, user)
  return NextResponse.json({ admin })
}
