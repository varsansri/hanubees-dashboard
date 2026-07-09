import { createServiceClient } from "@/lib/supabase/service"
import { NextResponse } from "next/server"

export async function GET() {
  const supabase = createServiceClient()
  const now = new Date().toISOString()

  const { data, error } = await supabase
    .from("announcements")
    .select("id, title, message, type, display_mode, duration, frequency")
    .eq("is_active", true)
    .or(`starts_at.is.null,starts_at.lte.${now}`)
    .or(`expires_at.is.null,expires_at.gte.${now}`)
    .maybeSingle()

  if (error || !data) {
    return NextResponse.json({ active: false })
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
