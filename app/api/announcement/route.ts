import { createServiceClient } from "@/lib/supabase/service"
import { NextResponse } from "next/server"
import crypto from "crypto"

function hashKey(key: string) {
  return crypto.createHash("sha256").update(key).digest("hex")
}

export async function GET(request: Request) {
  const supabase = createServiceClient()
  const now = new Date().toISOString()

  const { data, error } = await supabase
    .from("announcements")
    .select("id, title, message, type, display_mode, duration, frequency, target_api_key_ids")
    .eq("is_active", true)
    .or(`starts_at.is.null,starts_at.lte.${now}`)
    .or(`expires_at.is.null,expires_at.gte.${now}`)
    .maybeSingle()

  if (error || !data) {
    return NextResponse.json({ active: false })
  }

  const targets = data.target_api_key_ids as string[] | null
  if (targets && targets.length > 0) {
    const authHeader = request.headers.get("authorization")
    const apiKey = authHeader?.replace(/^Bearer\s+/i, "") || request.headers.get("x-api-key")
    if (!apiKey) {
      return NextResponse.json({ active: false })
    }
    const keyHash = hashKey(apiKey)
    const { data: key } = await supabase
      .from("api_keys")
      .select("id")
      .eq("key_hash", keyHash)
      .single()
    if (!key || !targets.includes(key.id)) {
      return NextResponse.json({ active: false })
    }
  }

  return NextResponse.json({
    active: true,
    id: data.id,
    title: data.title,
    message: data.message,
    type: data.type,
    display_mode: data.display_mode,
    duration: data.duration,
    frequency: data.frequency,
  })
}
