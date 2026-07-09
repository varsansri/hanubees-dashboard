"use server"

import { createServiceClient } from "@/lib/supabase/service"
import { ADMIN_EMAIL } from "@/lib/auth"

export async function signUpWithProfile(email: string, password: string, phone?: string) {
  const supabase = createServiceClient()

  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })

  if (authError) {
    return { error: authError.message }
  }

  if (!authData.user) {
    return { error: "Failed to create user" }
  }

  const role = email === ADMIN_EMAIL ? "admin" : "user"

  const { error: profileError } = await supabase.from("profiles").upsert({
    id: authData.user.id,
    email: authData.user.email,
    phone: phone || null,
    role,
    is_banned: false,
  })

  if (profileError) {
    return { error: profileError.message }
  }

  return { success: true }
}
