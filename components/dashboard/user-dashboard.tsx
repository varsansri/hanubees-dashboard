"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"
import { createApiKey, revokeApiKey } from "@/app/dashboard/actions"
import { KeyList } from "./key-list"
import { UsageList } from "./usage-list"
import { Copy, Check } from "lucide-react"

export type Profile = {
  id: string
  email: string
  full_name: string | null
  phone: string | null
  role: string
  is_banned: boolean
  created_at: string
}

export type ApiKey = {
  id: string
  name: string
  key_prefix: string
  is_revoked: boolean
  created_at: string
  last_used_at: string | null
}

export type UsageLog = {
  id: string
  action: string
  metadata: Record<string, any>
  created_at: string
}

export function UserDashboard({ profile, keys, logs }: { profile: Profile; keys: ApiKey[]; logs: UsageLog[] }) {
  const router = useRouter()
  const [newKeyName, setNewKeyName] = useState("")
  const [createdKey, setCreatedKey] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [creating, setCreating] = useState(false)
  const [revokingId, setRevokingId] = useState<string | null>(null)

  async function handleCreateKey(e: React.FormEvent) {
    e.preventDefault()
    if (!newKeyName.trim()) return
    setCreating(true)
    try { const key = await createApiKey(newKeyName.trim()); setCreatedKey(key); setNewKeyName(""); toast.success("API key created"); router.refresh() }
    catch (e: any) { toast.error(e.message || "Failed to create key") }
    finally { setCreating(false) }
  }

  async function handleRevoke(keyId: string) {
    setRevokingId(keyId)
    try { await revokeApiKey(keyId); toast.success("API key revoked"); router.refresh() }
    catch (e: any) { toast.error(e.message || "Failed to revoke key") }
    finally { setRevokingId(null) }
  }

  async function copyKey() {
    if (!createdKey) return
    await navigator.clipboard.writeText(createdKey)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-10 animate-fade-in">
        <div className="flex items-center gap-3">
          <img src="https://hanubees.com/logo.png" alt="HanuBees" width="36" height="36" style={{ borderRadius: 8 }} />
          <div>
            <h1 className="text-2xl font-extrabold text-[#f5f5f5]" style={{ letterSpacing: "-0.03em" }}>Dashboard</h1>
            <p className="text-sm text-[#666] mt-0.5">Manage your API keys and view usage</p>
          </div>
        </div>
        <form action="/api/auth/signout" method="post">
          <button type="submit" className="hb-btn hb-btn-secondary text-sm">Sign out</button>
        </form>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3 mb-10 animate-slide-up">
        <div className="hb-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#666] uppercase tracking-wide font-medium">Account</p>
            <p className="mt-1 text-sm text-[#f5f5f5] font-medium truncate max-w-[180px]">{profile.email}</p>
          </div>
          <div className="hb-icon-box"><UserIcon /></div>
        </div>
        <div className="hb-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#666] uppercase tracking-wide font-medium">Active Keys</p>
            <p className="mt-1 text-2xl font-bold text-[#f5f5f5]">{keys.filter((k) => !k.is_revoked).length}</p>
          </div>
          <div className="hb-icon-box"><KeyIcon /></div>
        </div>
        <div className="hb-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#666] uppercase tracking-wide font-medium">Usage (24h)</p>
            <p className="mt-1 text-2xl font-bold text-[#f5f5f5]">{logs.length}</p>
          </div>
          <div className="hb-icon-box"><ActivityIcon /></div>
        </div>
      </div>

      {/* Banned */}
      {profile.is_banned && (
        <div className="hb-card-static p-5 mb-10 border-red-500/20 bg-red-500/5">
          <p className="font-semibold text-red-400">Account Banned</p>
          <p className="text-sm text-red-400/80 mt-1">Your account has been suspended.</p>
        </div>
      )}

      {/* Tabs */}
      <div className="animate-slide-up stagger-2">
        <Tabs defaultValue="keys">
          <TabsList className="hb-card-static p-1 rounded-xl inline-flex gap-1 mb-6">
            <TabsTrigger value="keys" className="rounded-lg px-4 py-1.5 text-sm text-[#b4b4b4] data-[state=active]:bg-[#f7e96c] data-[state=active]:text-[#1a1a1a] transition-all">API Keys</TabsTrigger>
            <TabsTrigger value="usage" className="rounded-lg px-4 py-1.5 text-sm text-[#b4b4b4] data-[state=active]:bg-[#f7e96c] data-[state=active]:text-[#1a1a1a] transition-all">Usage</TabsTrigger>
          </TabsList>

          <TabsContent value="keys" className="space-y-6">
            <div className="hb-card-static p-6">
              <h3 className="text-base font-semibold text-[#f5f5f5] mb-1">Create API Key</h3>
              <p className="text-sm text-[#666] mb-4">Generate a new key for the HanuBees.Ai CLI</p>
              <form onSubmit={handleCreateKey} className="flex gap-2">
                <input placeholder="My laptop" value={newKeyName} onChange={(e) => setNewKeyName(e.target.value)} disabled={profile.is_banned} className="hb-input flex-1" />
                <button type="submit" disabled={creating || profile.is_banned} className="hb-btn hb-btn-primary text-sm">Create</button>
              </form>
              {createdKey && (
                <div className="hb-terminal mt-4 animate-slide-up">
                  <div className="hb-terminal-header">
                    <span className="hb-dot hb-dot-red" /><span className="hb-dot hb-dot-yellow" /><span className="hb-dot hb-dot-green" />
                  </div>
                  <div className="p-4 flex items-center gap-3">
                    <code className="flex-1 text-sm font-mono text-[#4ade80] break-all">{createdKey}</code>
                    <button onClick={copyKey} className="hb-btn hb-btn-secondary text-sm shrink-0">
                      {copied ? <Check size={16} /> : <Copy size={16} />}
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div className="hb-card-static p-6">
              <h3 className="text-base font-semibold text-[#f5f5f5] mb-1">Your API Keys</h3>
              <p className="text-sm text-[#666] mb-4">Revoke keys you no longer use</p>
              <KeyList keys={keys} onRevoke={handleRevoke} revokingId={revokingId} />
            </div>
          </TabsContent>

          <TabsContent value="usage">
            <div className="hb-card-static p-6">
              <h3 className="text-base font-semibold text-[#f5f5f5] mb-1">Recent Usage</h3>
              <p className="text-sm text-[#666] mb-4">Last 100 CLI actions</p>
              <UsageList logs={logs} />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function UserIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> }
function KeyIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.78 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg> }
function ActivityIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg> }