"use server"

import { createServiceClient } from "@/lib/supabase/service"
import { createClient } from "@/lib/supabase/server"
import { ADMIN_EMAIL } from "@/lib/auth"
import { revalidatePath } from "next/cache"

function randomHex(length: number) {
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("")
}

async function sha256(input: string) {
  const encoder = new TextEncoder()
  const data = encoder.encode(input)
  const hash = await crypto.subtle.digest("SHA-256", data)
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("")
}

async function ensureProfile(userId: string, userEmail: string) {
  const svc = createServiceClient()
  const { data: p } = await svc.from("profiles").select("id").eq("id", userId).maybeSingle()
  if (p) return

  const role = userEmail === ADMIN_EMAIL ? "admin" : "user"
  await svc.from("profiles").upsert({ id: userId, email: userEmail, role, is_banned: false })
}

export async function getProfile() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return null

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle()

    return profile || { id: user.id, email: user.email, full_name: null, role: "user", is_banned: false, created_at: new Date().toISOString() }
  } catch (e) {
    return null
  }
}

export async function getApiKeys() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return []

    const { data } = await supabase.from("api_keys").select("*").eq("user_id", user.id).order("created_at", { ascending: false })
    return data || []
  } catch {
    return []
  }
}

export async function getUsageLogs() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return []

    const { data } = await supabase
      .from("usage_logs")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(100)
    return data || []
  } catch {
    return []
  }
}

export async function createApiKey(name: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")

  await ensureProfile(user.id, user.email!)

  const keyValue = `hb_${randomHex(32)}`
  const keyHash = await sha256(keyValue)
  const keyPrefix = keyValue.slice(0, 10)

  const { error } = await supabase.from("api_keys").insert({
    user_id: user.id,
    name,
    key_hash: keyHash,
    key_prefix: keyPrefix,
  })

  if (error) throw new Error(error.message)

  revalidatePath("/dashboard")
  return keyValue
}

export async function revokeApiKey(keyId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")

  const { error } = await supabase
    .from("api_keys")
    .update({ is_revoked: true, revoked_at: new Date().toISOString() })
    .eq("id", keyId)
    .eq("user_id", user.id)

  if (error) throw new Error(error.message)
  revalidatePath("/dashboard")
}
