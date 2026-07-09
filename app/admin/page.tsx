import { createServiceClient } from "@/lib/supabase/service"
import { createClient } from "@/lib/supabase/server"
import { ADMIN_EMAIL } from "@/lib/auth"
import { redirect } from "next/navigation"
import { AdminDashboard } from "@/components/admin/admin-dashboard"
import { getUsers, getUsageStats, getKeyUsageStats, getAnnouncements, getAllApiKeys } from "./actions"

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const svc = createServiceClient()

  let { data: profile } = await svc.from("profiles").select("role").eq("id", user.id).maybeSingle()

  if (!profile) {
    const role = user.email === ADMIN_EMAIL ? "admin" : "user"
    await svc.from("profiles").upsert({ id: user.id, email: user.email, role, is_banned: false })
    profile = { role }
  }

  if (profile.role !== "admin") redirect("/dashboard")

  const users = await getUsers()
  const usageStats = await getUsageStats()
  const keyUsageStats = await getKeyUsageStats()
  const announcements = await getAnnouncements()
  const allApiKeys = await getAllApiKeys()

  return (
    <div className="min-h-full gradient-bg">
      <AdminDashboard users={users || []} usageStats={usageStats || []} currentUserId={user.id} keyUsageStats={keyUsageStats || {}} announcements={announcements || []} allApiKeys={allApiKeys || []} />
    </div>
  )
}
