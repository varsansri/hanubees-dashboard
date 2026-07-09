"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"
import { banUser, unbanUser, revokeApiKey } from "@/app/admin/actions"
import { UsersTable } from "./users-table"
import { KeysTable, KeyUsageEntry } from "./keys-table"
import { ActivityChart } from "./activity-chart"
import { KeyUsageTab } from "./key-usage-tab"
import { AnnouncementsTab } from "./announcements-tab"

export type UserWithKeys = {
  id: string
  email: string
  full_name: string | null
  phone: string | null
  role: string
  is_banned: boolean
  created_at: string
  api_keys: { id: string; name: string; key_prefix: string; is_revoked: boolean; created_at: string; last_used_at: string | null }[]
}

export type UsageStat = { user_id: string; api_key_id: string | null; action: string; created_at: string; metadata: Record<string, any> }

export function AdminDashboard({ users, usageStats, currentUserId, keyUsageStats, announcements, allApiKeys }: { users: UserWithKeys[]; usageStats: UsageStat[]; currentUserId: string; keyUsageStats: Record<string, KeyUsageEntry>; announcements: any[]; allApiKeys: any[] }) {
  const router = useRouter()
  const [loadingUserId, setLoadingUserId] = useState<string | null>(null)
  const [loadingKeyId, setLoadingKeyId] = useState<string | null>(null)

  const activeUsers = users.filter((u) => !u.is_banned).length
  const totalKeys = users.reduce((acc, u) => acc + u.api_keys.length, 0)
  const revokedKeys = users.reduce((acc, u) => acc + u.api_keys.filter((k) => k.is_revoked).length, 0)
  const totalRequests = Object.values(keyUsageStats).reduce((sum, k) => sum + k.total, 0)
  const activeKeysToday = Object.values(keyUsageStats).filter((k) => k.today > 0).length

  async function handleBan(userId: string) { setLoadingUserId(userId); try { await banUser(userId); toast.success("User banned"); router.refresh() } catch (e: any) { toast.error(e.message) } finally { setLoadingUserId(null) } }
  async function handleUnban(userId: string) { setLoadingUserId(userId); try { await unbanUser(userId); toast.success("User unbanned"); router.refresh() } catch (e: any) { toast.error(e.message) } finally { setLoadingUserId(null) } }
  async function handleRevokeKey(keyId: string) { setLoadingKeyId(keyId); try { await revokeApiKey(keyId); toast.success("Key revoked"); router.refresh() } catch (e: any) { toast.error(e.message) } finally { setLoadingKeyId(null) } }

  const allKeysMeta = users.flatMap((user) => user.api_keys.map((key) => ({ id: key.id, name: key.name, userEmail: user.email, is_revoked: key.is_revoked })))

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex items-center justify-between mb-10 animate-fade-in">
        <div className="flex items-center gap-3">
          <img src="https://hanubees.com/logo.png" alt="HanuBees" width="36" height="36" style={{ borderRadius: 8 }} />
          <div>
            <h1 className="text-2xl font-extrabold text-[#f5f5f5]" style={{ letterSpacing: "-0.03em" }}>Admin</h1>
            <p className="text-sm text-[#666] mt-0.5">Manage users, keys, and access</p>
          </div>
        </div>
        <form action="/api/auth/signout" method="post">
          <button type="submit" className="hb-btn hb-btn-secondary text-sm">Sign out</button>
        </form>
      </div>

      <div className="grid gap-4 md:grid-cols-6 mb-10 animate-slide-up">
        <div className="hb-card p-5 flex items-center justify-between">
          <div><p className="text-xs text-[#666] uppercase tracking-wide font-medium">Total Users</p><p className="mt-1 text-2xl font-bold text-[#f5f5f5]">{users.length}</p></div>
          <div className="hb-icon-box"><UsersIcon /></div>
        </div>
        <div className="hb-card p-5 flex items-center justify-between">
          <div><p className="text-xs text-[#666] uppercase tracking-wide font-medium">Active</p><p className="mt-1 text-2xl font-bold text-[#4ade80]">{activeUsers}</p></div>
          <div className="hb-icon-box" style={{ background: "rgba(74,222,128,0.1)", color: "#4ade80" }}><CheckIcon /></div>
        </div>
        <div className="hb-card p-5 flex items-center justify-between">
          <div><p className="text-xs text-[#666] uppercase tracking-wide font-medium">Total Keys</p><p className="mt-1 text-2xl font-bold text-[#f5f5f5]">{totalKeys}</p></div>
          <div className="hb-icon-box"><KeyIcon /></div>
        </div>
        <div className="hb-card p-5 flex items-center justify-between">
          <div><p className="text-xs text-[#666] uppercase tracking-wide font-medium">Revoked</p><p className="mt-1 text-2xl font-bold text-[#ef4444]">{revokedKeys}</p></div>
          <div className="hb-icon-box" style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444" }}><XIcon /></div>
        </div>
        <div className="hb-card p-5 flex items-center justify-between">
          <div><p className="text-xs text-[#666] uppercase tracking-wide font-medium">Requests</p><p className="mt-1 text-2xl font-bold text-[#f5f5f5]">{totalRequests.toLocaleString()}</p></div>
          <div className="hb-icon-box"><ActivityIcon /></div>
        </div>
        <div className="hb-card p-5 flex items-center justify-between">
          <div><p className="text-xs text-[#666] uppercase tracking-wide font-medium">Active Today</p><p className="mt-1 text-2xl font-bold text-[#f7e96c]">{activeKeysToday}</p></div>
          <div className="hb-icon-box" style={{ background: "rgba(247,233,108,0.1)", color: "#f7e96c" }}><ZapIcon /></div>
        </div>
      </div>

      <div className="animate-slide-up stagger-2">
        <Tabs defaultValue="users">
          <TabsList className="hb-card-static p-1 rounded-xl inline-flex gap-1 mb-6">
            <TabsTrigger value="users" className="rounded-lg px-4 py-1.5 text-sm text-[#b4b4b4] data-[state=active]:bg-[#f7e96c] data-[state=active]:text-[#1a1a1a] transition-all">Users</TabsTrigger>
            <TabsTrigger value="keys" className="rounded-lg px-4 py-1.5 text-sm text-[#b4b4b4] data-[state=active]:bg-[#f7e96c] data-[state=active]:text-[#1a1a1a] transition-all">API Keys</TabsTrigger>
            <TabsTrigger value="key-usage" className="rounded-lg px-4 py-1.5 text-sm text-[#b4b4b4] data-[state=active]:bg-[#f7e96c] data-[state=active]:text-[#1a1a1a] transition-all">Key Usage</TabsTrigger>
            <TabsTrigger value="announcements" className="rounded-lg px-4 py-1.5 text-sm text-[#b4b4b4] data-[state=active]:bg-[#f7e96c] data-[state=active]:text-[#1a1a1a] transition-all">Announce</TabsTrigger>
            <TabsTrigger value="activity" className="rounded-lg px-4 py-1.5 text-sm text-[#b4b4b4] data-[state=active]:bg-[#f7e96c] data-[state=active]:text-[#1a1a1a] transition-all">Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <div className="hb-card-static p-6">
              <h3 className="text-base font-semibold text-[#f5f5f5] mb-1">All Users</h3>
              <p className="text-sm text-[#666] mb-4">Ban or unban users — banned users lose CLI access instantly</p>
              <UsersTable users={users} currentUserId={currentUserId} loadingUserId={loadingUserId} onBan={handleBan} onUnban={handleUnban} />
            </div>
          </TabsContent>
          <TabsContent value="keys">
            <div className="hb-card-static p-6">
              <h3 className="text-base font-semibold text-[#f5f5f5] mb-1">All API Keys</h3>
              <p className="text-sm text-[#666] mb-4">Revoke individual keys — usage stats shown inline</p>
              <KeysTable users={users} loadingKeyId={loadingKeyId} onRevoke={handleRevokeKey} keyUsageStats={keyUsageStats} />
            </div>
          </TabsContent>
          <TabsContent value="key-usage">
            <KeyUsageTab keys={allKeysMeta} keyUsageStats={keyUsageStats} />
          </TabsContent>
          <TabsContent value="announcements">
            <div className="hb-card-static p-6">
              <AnnouncementsTab initial={announcements} allKeys={allApiKeys} />
            </div>
          </TabsContent>
          <TabsContent value="activity">
            <div className="hb-card-static p-6">
              <h3 className="text-base font-semibold text-[#f5f5f5] mb-1">Activity</h3>
              <p className="text-sm text-[#666] mb-4">Last 30 days</p>
              <ActivityChart usageStats={usageStats} />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function UsersIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg> }
function CheckIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg> }
function KeyIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.78 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg> }
function XIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg> }
function ActivityIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg> }
function ZapIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> }
