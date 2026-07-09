import { type NextRequest, NextResponse } from "next/server"
import { updateSession } from "@/lib/supabase/middleware"
import { ADMIN_EMAIL } from "@/lib/auth"

export async function middleware(request: NextRequest) {
  const { user, supabaseResponse, supabase } = await updateSession(request)

  if (!user) {
    if (request.nextUrl.pathname.startsWith("/admin") || request.nextUrl.pathname.startsWith("/dashboard")) {
      return NextResponse.redirect(new URL("/login", request.url))
    }
    return supabaseResponse
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", user.id)
    .maybeSingle()

  if (!profile) {
    // Don't redirect - let the page create the profile (uses service client)
    // Just let them through
  } else if (request.nextUrl.pathname === "/login") {
    return NextResponse.redirect(new URL(profile.role === "admin" ? "/admin" : "/dashboard", request.url))
  }

  if (profile && request.nextUrl.pathname.startsWith("/admin") && profile.role !== "admin") {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
