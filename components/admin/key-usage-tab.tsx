"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { KeyUsageEntry } from "./keys-table"
import { getKeyTimeline } from "@/app/admin/actions"

type KeyMeta = { id: string; name: string; userEmail: string; is_revoked: boolean }

export function KeyUsageTab({ keys, keyUsageStats }: { keys: KeyMeta[]; keyUsageStats: Record<string, KeyUsageEntry> }) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const [timeline, setTimeline] = useState<any>(null)
  const [loadingTimeline, setLoadingTimeline] = useState(false)

  const ranked = keys
    .map((k) => ({ ...k, usage: keyUsageStats[k.id] || null }))
    .filter((k) => k.usage && k.usage.total > 0)
    .sort((a, b) => (b.usage?.total || 0) - (a.usage?.total || 0))

  const totalRequests = ranked.reduce((sum, k) => sum + (k.usage?.total || 0), 0)
  const totalToday = ranked.reduce((sum, k) => sum + (k.usage?.today || 0), 0)

  async function loadTimeline(keyId: string) {
    setSelectedKey(keyId)
    setLoadingTimeline(true)
    try { setTimeline(await getKeyTimeline(keyId, 14)) } catch { setTimeline(null) } finally { setLoadingTimeline(false) }
  }

  if (ranked.length === 0) return (
    <div className="hb-card-static p-6">
      <h3 className="text-base font-semibold text-[#f5f5f5] mb-1">Key Usage</h3>
      <p className="text-sm text-[#666] text-center py-8">No usage data recorded yet.</p>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <div className="hb-card-static p-5">
          <p className="text-xs text-[#666] uppercase tracking-wide font-medium">Total Requests</p>
          <p className="mt-1 text-2xl font-bold text-[#f5f5f5]">{totalRequests.toLocaleString()}</p>
        </div>
        <div className="hb-card-static p-5">
          <p className="text-xs text-[#666] uppercase tracking-wide font-medium">Today</p>
          <p className="mt-1 text-2xl font-bold text-[#4ade80]">{totalToday.toLocaleString()}</p>
        </div>
        <div className="hb-card-static p-5">
          <p className="text-xs text-[#666] uppercase tracking-wide font-medium">Active Keys</p>
          <p className="mt-1 text-2xl font-bold text-[#f5f5f5]">{ranked.filter((k) => k.usage?.today && k.usage.today > 0).length}</p>
        </div>
        <div className="hb-card-static p-5">
          <p className="text-xs text-[#666] uppercase tracking-wide font-medium">Top Key</p>
          <p className="mt-1 text-lg font-bold text-[#f7e96c] truncate">{ranked[0]?.name || "—"}</p>
          <p className="text-xs text-[#666]">{ranked[0]?.usage?.total.toLocaleString() || 0} requests</p>
        </div>
      </div>

      <div className="hb-card-static p-6">
        <h3 className="text-base font-semibold text-[#f5f5f5] mb-1">Key Usage Ranking</h3>
        <p className="text-sm text-[#666] mb-4">All keys sorted by total requests (lifetime). Click a row for daily breakdown.</p>
        <Table>
          <TableHeader>
            <TableRow className="border-[#262626]">
              <TableHead className="text-[#666] font-medium w-10">#</TableHead>
              <TableHead className="text-[#666] font-medium">Key Name</TableHead>
              <TableHead className="text-[#666] font-medium">User</TableHead>
              <TableHead className="text-[#666] font-medium">Total</TableHead>
              <TableHead className="text-[#666] font-medium">30d</TableHead>
              <TableHead className="text-[#666] font-medium">7d</TableHead>
              <TableHead className="text-[#666] font-medium">Today</TableHead>
              <TableHead className="text-[#666] font-medium">Last Used</TableHead>
              <TableHead className="text-[#666] font-medium">Top Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ranked.map((key, i) => {
              const u = key.usage!
              const topActions = Object.entries(u.actions).sort(([, a], [, b]) => b - a).slice(0, 3)
              const isSelected = selectedKey === key.id
              return (
                <TableRow key={key.id} className={`border-[#262626] transition-colors cursor-pointer ${isSelected ? "bg-[#f7e96c]/5" : "hover:bg-[#1a1a1a]/50"}`} onClick={() => loadTimeline(key.id)}>
                  <TableCell className="text-[#666] font-mono text-sm">{i + 1}</TableCell>
                  <TableCell className="font-medium text-[#f5f5f5] flex items-center gap-2">{key.name}{key.is_revoked && <span className="hb-tag text-[10px]" style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444" }}>Revoked</span>}</TableCell>
                  <TableCell className="text-[#b4b4b4] text-sm">{key.userEmail}</TableCell>
                  <TableCell className="text-[#f5f5f5] font-semibold">{u.total.toLocaleString()}</TableCell>
                  <TableCell className="text-[#b4b4b4]">{u.month.toLocaleString()}</TableCell>
                  <TableCell className="text-[#b4b4b4]">{u.week.toLocaleString()}</TableCell>
                  <TableCell><span style={{ color: u.today > 0 ? "#4ade80" : "#666" }} className="font-medium">{u.today}</span></TableCell>
                  <TableCell className="text-[#666] text-sm">{new Date(u.lastUsed).toLocaleString()}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {topActions.map(([action, count]) => (
                        <span key={action} className="text-[10px] rounded-md px-1.5 py-0.5 capitalize" style={{ background: "rgba(255,255,255,0.05)", color: "#b4b4b4" }}>{action.replace(/_/g, " ")} ({count})</span>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      {selectedKey && (
        <div className="hb-card-static p-6">
          <h3 className="text-base font-semibold text-[#f5f5f5] mb-4">Daily Breakdown — {ranked.find((k) => k.id === selectedKey)?.name}</h3>
          {loadingTimeline ? <p className="text-sm text-[#666]">Loading...</p> : timeline ? (
            <div>
              <div className="flex items-end gap-2 overflow-x-auto pb-2 min-h-[100px]">
                {Object.entries(timeline.dailyBreakdown).sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime()).map(([day, count]) => {
                  const max = Math.max(...(Object.values(timeline.dailyBreakdown) as number[]), 1)
                  const height = Math.max((((count as number) / max) * 80), 4)
                  return (
                    <div key={day} className="flex flex-col items-center gap-1 min-w-[42px]">
                      <div className="w-full rounded-sm bg-[#f7e96c]/20 transition-all hover:bg-[#f7e96c]/30" style={{ height: `${height}px` }} />
                      <span className="text-[10px] text-[#666]">{new Date(day).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
                      <span className="text-xs font-medium text-[#b4b4b4]">{count as number}</span>
                    </div>
                  )
                })}
              </div>
              <div className="mt-4">
                <h4 className="text-sm font-medium text-[#b4b4b4] mb-2">Recent Requests</h4>
                <Table>
                  <TableHeader>
                    <TableRow className="border-[#262626]">
                      <TableHead className="text-[#666] font-medium">Time</TableHead>
                      <TableHead className="text-[#666] font-medium">Action</TableHead>
                      <TableHead className="text-[#666] font-medium">IP</TableHead>
                      <TableHead className="text-[#666] font-medium">Model</TableHead>
                      <TableHead className="text-[#666] font-medium">Source</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(timeline.logs || []).slice(0, 50).map((log: any, j: number) => (
                      <TableRow key={j} className="border-[#262626] hover:bg-[#1a1a1a]/50 transition-colors">
                        <TableCell className="text-[#666] text-xs">{new Date(log.created_at).toLocaleString()}</TableCell>
                        <TableCell className="text-[#b4b4b4] text-sm capitalize">{log.action.replace(/_/g, " ")}</TableCell>
                        <TableCell><code className="text-xs text-[#666]">{log.metadata?.ip || "—"}</code></TableCell>
                        <TableCell><code className="text-xs text-[#666]">{log.metadata?.model || "—"}</code></TableCell>
                        <TableCell><code className="text-xs text-[#666]">{log.metadata?.source || "cli"}</code></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          ) : <p className="text-sm text-[#666]">Failed to load timeline.</p>}
        </div>
      )}
    </div>
  )
}
