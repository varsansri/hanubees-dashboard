"use server"

import { createServiceClient } from "@/lib/supabase/service"
import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function getUsers() {
  const svc = createServiceClient()

  const { data: users, error } = await svc
    .from("profiles")
    .select(`
      *,
      api_keys:api_keys(id, name, key_prefix, is_revoked, created_at, last_used_at)
    `)
    .order("created_at", { ascending: false })

  if (error) throw error
  return users
}

export async function getUsageStats() {
  const svc = createServiceClient()

  const { data: logs, error } = await svc
    .from("usage_logs")
    .select("user_id, api_key_id, action, created_at, metadata")
    .gte("created_at", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())

  if (error) throw error
  return logs
}

export async function getKeyUsageStats() {
  const svc = createServiceClient()
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()
  const weekStart = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  const monthStart = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()

  const { data: raw, error } = await svc
    .from("usage_logs")
    .select("api_key_id, created_at, action, metadata")

  if (error) throw error

  type Entry = {
    total: number; today: number; week: number; month: number
    lastUsed: string; lastAction: string; lastMetadata: Record<string, any>
    actions: Record<string, number>
  }
  const groups = new Map<string, Entry>()

  for (const row of raw || []) {
    if (!row.api_key_id) continue
    const existing = groups.get(row.api_key_id)
    const g: Entry = existing || {
      total: 0, today: 0, week: 0, month: 0,
      lastUsed: row.created_at, lastAction: row.action,
      lastMetadata: row.metadata || {}, actions: {} as Record<string, number>,
    }
    g.total++
    g.actions[row.action] = (g.actions[row.action] || 0) + 1
    if (row.created_at >= todayStart) g.today++
    if (row.created_at >= weekStart) g.week++
    if (row.created_at >= monthStart) g.month++
    if (row.created_at > g.lastUsed) {
      g.lastUsed = row.created_at
      g.lastAction = row.action
      g.lastMetadata = row.metadata || {}
    }
    groups.set(row.api_key_id, g)
  }

  return Object.fromEntries(groups)
}

export async function getKeyTimeline(apiKeyId: string, days: number = 14) {
  const svc = createServiceClient()
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

  const { data, error } = await svc
    .from("usage_logs")
    .select("created_at, action, metadata")
    .eq("api_key_id", apiKeyId)
    .gte("created_at", since)
    .order("created_at", { ascending: false })

  if (error) throw error

  const dailyMap = new Map<string, number>()
  for (const row of data || []) {
    const day = new Date(row.created_at).toLocaleDateString()
    dailyMap.set(day, (dailyMap.get(day) || 0) + 1)
  }

  return {
    logs: data || [],
    dailyBreakdown: Object.fromEntries(dailyMap),
  }
}

export async function banUser(userId: string) {
  const svc = createServiceClient()

  const { error } = await svc
    .from("profiles")
    .update({ is_banned: true, updated_at: new Date().toISOString() })
    .eq("id", userId)

  if (error) throw error

  await svc
    .from("api_keys")
    .update({ is_revoked: true, revoked_at: new Date().toISOString() })
    .eq("user_id", userId)

  revalidatePath("/admin")
}

export async function unbanUser(userId: string) {
  const svc = createServiceClient()

  const { error } = await svc
    .from("profiles")
    .update({ is_banned: false, updated_at: new Date().toISOString() })
    .eq("id", userId)

  if (error) throw error
  revalidatePath("/admin")
}

export async function revokeApiKey(keyId: string) {
  const svc = createServiceClient()

  const { error } = await svc
    .from("api_keys")
    .update({ is_revoked: true, revoked_at: new Date().toISOString() })
    .eq("id", keyId)

  if (error) throw error
  revalidatePath("/admin")
}

export async function getAnnouncements() {
  const svc = createServiceClient()
  const { data, error } = await svc
    .from("announcements")
    .select("*")
    .order("created_at", { ascending: false })
  if (error) throw error
  return data
}

export async function createAnnouncement(input: {
  title?: string
  message: string
  type?: string
  display_mode?: string
  duration?: number
  frequency?: string
  is_active?: boolean
  starts_at?: string
  expires_at?: string
  target_api_key_ids?: string[] | null
}) {
  const svc = createServiceClient()

  if (input.is_active) {
    await svc.from("announcements").update({ is_active: false, updated_at: new Date().toISOString() }).neq("is_active", false)
  }

  const { error } = await svc.from("announcements").insert({
    title: input.title || null,
    message: input.message,
    type: input.type || "info",
    display_mode: input.display_mode || "popup",
    duration: input.duration ?? 4,
    frequency: input.frequency || "once",
    is_active: input.is_active || false,
    starts_at: input.starts_at || null,
    expires_at: input.expires_at || null,
    target_api_key_ids: input.target_api_key_ids || null,
  })
  if (error) throw error
  revalidatePath("/admin")
}

export async function updateAnnouncement(id: string, input: {
  title?: string
  message?: string
  type?: string
  display_mode?: string
  duration?: number
  frequency?: string
  is_active?: boolean
  starts_at?: string
  expires_at?: string
  target_api_key_ids?: string[] | null
}) {
  const svc = createServiceClient()

  if (input.is_active) {
    await svc.from("announcements").update({ is_active: false, updated_at: new Date().toISOString() }).neq("is_active", false)
  }

  const updates: Record<string, any> = { updated_at: new Date().toISOString() }
  if (input.title !== undefined) updates.title = input.title || null
  if (input.message !== undefined) updates.message = input.message
  if (input.type !== undefined) updates.type = input.type
  if (input.display_mode !== undefined) updates.display_mode = input.display_mode
  if (input.duration !== undefined) updates.duration = input.duration
  if (input.frequency !== undefined) updates.frequency = input.frequency
  if (input.is_active !== undefined) updates.is_active = input.is_active
  if (input.starts_at !== undefined) updates.starts_at = input.starts_at || null
  if (input.expires_at !== undefined) updates.expires_at = input.expires_at || null
  if (input.target_api_key_ids !== undefined) updates.target_api_key_ids = input.target_api_key_ids || null

  const { error } = await svc.from("announcements").update(updates).eq("id", id)
  if (error) throw error
  revalidatePath("/admin")
}

export async function deleteAnnouncement(id: string) {
  const svc = createServiceClient()
  const { error } = await svc.from("announcements").delete().eq("id", id)
  if (error) throw error
  revalidatePath("/admin")
}

export async function getAllApiKeys() {
  const svc = createServiceClient()
  const { data: keys, error } = await svc
    .from("api_keys")
    .select("id, name, key_prefix, user_id, is_revoked")
    .eq("is_revoked", false)
    .order("created_at", { ascending: false })
  if (error) throw error

  const userIds = [...new Set((keys || []).map((k: any) => k.user_id))]
  const { data: profiles } = await svc
    .from("profiles")
    .select("id, email")
    .in("id", userIds)

  const emailMap = new Map((profiles || []).map((p: any) => [p.id, p.email]))

  return (keys || []).map((k: any) => ({
    id: k.id,
    name: k.name,
    prefix: k.key_prefix,
    email: emailMap.get(k.user_id) || "unknown",
  }))
}
