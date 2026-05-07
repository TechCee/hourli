import { NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { createClient as createAdminClient } from "@supabase/supabase-js"
import { cookies } from "next/headers"

function generateCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

export async function POST(request: Request) {
  const cookieStore = await cookies()

  // Verify caller is a superadmin
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: sa } = await supabase
    .from("superadmins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle()

  if (!sa) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceKey) return NextResponse.json({ error: "Service role key not configured" }, { status: 500 })

  const adminSupabase = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceKey,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )

  const body = await request.json()
  const { companyName, primaryColor, adminFullName, adminEmail, adminPassword } = body

  if (!companyName || !adminFullName || !adminEmail || !adminPassword) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }
  if (adminPassword.length < 8) {
    return NextResponse.json({ error: "Admin password must be at least 8 characters" }, { status: 400 })
  }

  // Create company first so we have the ID available for the user metadata
  const inviteCode = generateCode()
  const { data: company, error: companyError } = await adminSupabase
    .from("companies")
    .insert({
      name: companyName,
      primary_color: primaryColor || "#6366f1",
      invite_code: inviteCode,
    })
    .select()
    .single()

  if (companyError || !company) {
    return NextResponse.json({ error: companyError?.message || "Failed to create company" }, { status: 500 })
  }

  // Create the auth user, passing role and company_id in user_metadata so the
  // handle_new_user trigger can create a fully-populated profile atomically.
  const { data: adminUser, error: adminUserError } = await adminSupabase.auth.admin.createUser({
    email: adminEmail,
    password: adminPassword,
    user_metadata: {
      full_name: adminFullName,
      role: "admin",
      company_id: company.id,
    },
    email_confirm: true,
  })

  if (adminUserError || !adminUser.user) {
    await adminSupabase.from("companies").delete().eq("id", company.id)
    return NextResponse.json({ error: adminUserError?.message || "Failed to create admin user" }, { status: 500 })
  }

  // Explicit update as a safety net in case the trigger ran before the metadata
  // was available or the project is using an older trigger definition.
  const { error: updateError } = await adminSupabase
    .from("profiles")
    .update({
      full_name: adminFullName,
      email: adminEmail,
      role: "admin",
      company_id: company.id,
    })
    .eq("id", adminUser.user.id)

  // If the update found no row the trigger didn't run — insert directly.
  if (updateError) {
    const { error: insertError } = await adminSupabase
      .from("profiles")
      .insert({
        id: adminUser.user.id,
        full_name: adminFullName,
        email: adminEmail,
        role: "admin",
        company_id: company.id,
      })

    if (insertError) {
      await adminSupabase.auth.admin.deleteUser(adminUser.user.id)
      await adminSupabase.from("companies").delete().eq("id", company.id)
      return NextResponse.json({ error: `Profile creation failed: ${insertError.message}` }, { status: 500 })
    }
  }

  // Verify the profile has company_id set before declaring success
  const { data: verifiedProfile } = await adminSupabase
    .from("profiles")
    .select("company_id, role")
    .eq("id", adminUser.user.id)
    .single()

  if (!verifiedProfile?.company_id) {
    await adminSupabase.auth.admin.deleteUser(adminUser.user.id)
    await adminSupabase.from("companies").delete().eq("id", company.id)
    return NextResponse.json({ error: "Profile was not linked to the company. Please update your Supabase trigger (see supabase-schema.sql) and try again." }, { status: 500 })
  }

  return NextResponse.json({
    company: { id: company.id, name: company.name, inviteCode },
    admin: { email: adminEmail, fullName: adminFullName },
  })
}
