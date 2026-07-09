import { createServiceClient } from "@/lib/supabase/service"
import { NextResponse } from "next/server"
import crypto from "crypto"

function hashKey(key: string) {
  return crypto.createHash("sha256").update(key).digest("hex")
}

export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization")
  const apiKey = authHeader?.replace(/^Bearer\s+/i, "") || request.headers.get("x-api-key")

  if (!apiKey) {
    return NextResponse.json({ valid: false, error: "Missing API key" }, { status: 401 })
  }

  const supabase = createServiceClient()
  const keyHash = hashKey(apiKey)

  const { data: key, error: keyError } = await supabase
    .from("api_keys")
    .select("id, user_id, name, is_revoked, created_at")
    .eq("key_hash", keyHash)
    .single()

  if (keyError || !key) {
    return NextResponse.json({ valid: false, error: "Invalid API key" }, { status: 401 })
  }

  if (key.is_revoked) {
    return NextResponse.json({ valid: false, error: "API key revoked" }, { status: 403 })
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, email, is_banned")
    .eq("id", key.user_id)
    .single()

  if (profileError || !profile) {
    return NextResponse.json({ valid: false, error: "User not found" }, { status: 401 })
  }

  if (profile.is_banned) {
    return NextResponse.json({ valid: false, error: "User banned" }, { status: 403 })
  }

  // Update last used time asynchronously
  supabase
    .from("api_keys")
    .update({ last_used_at: new Date().toISOString() })
    .eq("id", key.id)
    .then()

  const forwardedFor = request.headers.get("x-forwarded-for")
  const ip = forwardedFor?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown"
  const userAgent = request.headers.get("user-agent") || "unknown"
  let body: any = {}
  try { body = await request.json() } catch {}

  supabase
    .from("usage_logs")
    .insert({
      user_id: key.user_id,
      api_key_id: key.id,
      action: body.action || "validate_key",
      metadata: {
        ip,
        user_agent: userAgent?.slice(0, 256),
        model: body.model || null,
        provider: body.provider || null,
        source: body.source || "cli",
        session_id: body.session_id || null,
        version: body.version || null,
      },
    })
    .then()

  return NextResponse.json({
    valid: true,
    user: {
      id: profile.id,
      email: profile.email,
    },
    key: {
      id: key.id,
      name: key.name,
      created_at: key.created_at,
    },
  })
}
