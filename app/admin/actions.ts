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
