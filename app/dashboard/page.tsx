import { createServiceClient } from "@/lib/supabase/service"
import { createClient } from "@/lib/supabase/server"
import { ADMIN_EMAIL } from "@/lib/auth"
import { redirect } from "next/navigation"
import { UserDashboard } from "@/components/dashboard/user-dashboard"
import { getApiKeys, getUsageLogs } from "./actions"

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const svc = createServiceClient()

  let { data: profile } = await svc.from("profiles").select("*").eq("id", user.id).maybeSingle()

  if (!profile) {
    const role = user.email === ADMIN_EMAIL ? "admin" : "user"
    await svc.from("profiles").upsert({ id: user.id, email: user.email, role, is_banned: false })
    profile = { id: user.id, email: user.email || "", role, is_banned: false, full_name: null, phone: null, created_at: new Date().toISOString() }
  }

  const keys = await getApiKeys()
  const logs = await getUsageLogs()

  return (
    <div className="min-h-full gradient-bg">
      <UserDashboard profile={profile} keys={keys || []} logs={logs || []} />
    </div>
  )
}