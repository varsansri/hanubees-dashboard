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
    return NextResponse.json({ error: "Missing API key" }, { status: 401 })
  }

  const supabase = createServiceClient()
  const keyHash = hashKey(apiKey)

  const { data: key } = await supabase
    .from("api_keys")
    .select("id, user_id, is_revoked")
    .eq("key_hash", keyHash)
    .single()

  if (!key || key.is_revoked) {
    return NextResponse.json({ error: "Invalid key" }, { status: 401 })
  }

  let body: any = {}
  try { body = await request.json() } catch {}

  const forwardedFor = request.headers.get("x-forwarded-for")
  const ip = forwardedFor?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown"
  const userAgent = request.headers.get("user-agent") || "unknown"

  supabase
    .from("usage_logs")
    .insert({
      user_id: key.user_id,
      api_key_id: key.id,
      action: body.action || "request",
      metadata: {
        ip,
        user_agent: userAgent?.slice(0, 256),
        model: body.model || null,
        provider: body.provider || null,
        session_id: body.session_id || null,
        source: body.source || "cli",
        version: body.version || null,
      },
    })
    .then()

  supabase
    .from("api_keys")
    .update({ last_used_at: new Date().toISOString() })
    .eq("id", key.id)
    .then()

  return NextResponse.json({ logged: true })
}
