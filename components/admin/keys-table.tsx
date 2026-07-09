import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { UserWithKeys } from "./admin-dashboard"

export type KeyUsageEntry = {
  total: number
  today: number
  week: number
  month: number
  lastUsed: string
  lastAction: string
  lastMetadata: Record<string, any>
  actions: Record<string, number>
}

export function KeysTable({ users, loadingKeyId, onRevoke, keyUsageStats }: { users: UserWithKeys[]; loadingKeyId: string | null; onRevoke: (id: string) => void; keyUsageStats: Record<string, KeyUsageEntry> }) {
  const allKeys = users.flatMap((user) => user.api_keys.map((key) => ({ ...key, userEmail: user.email, userId: user.id })))
  if (allKeys.length === 0) return <p className="text-sm text-[#666] text-center py-8">No API keys found.</p>
  return (
    <Table>
      <TableHeader>
        <TableRow className="border-[#262626]">
          <TableHead className="text-[#666] font-medium">Name</TableHead>
          <TableHead className="text-[#666] font-medium">User</TableHead>
          <TableHead className="text-[#666] font-medium">Prefix</TableHead>
          <TableHead className="text-[#666] font-medium">Requests (30d)</TableHead>
          <TableHead className="text-[#666] font-medium">Today</TableHead>
          <TableHead className="text-[#666] font-medium">Last Used</TableHead>
          <TableHead className="text-[#666] font-medium">Status</TableHead>
          <TableHead className="text-[#666] font-medium text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {allKeys.map((key) => {
          const usage = keyUsageStats[key.id]
          return (
            <TableRow key={key.id} className="border-[#262626] hover:bg-[#1a1a1a]/50 transition-colors">
              <TableCell className="font-medium text-[#f5f5f5]">{key.name}</TableCell>
              <TableCell className="text-[#b4b4b4] text-sm">{key.userEmail}</TableCell>
              <TableCell><code className="rounded-lg bg-[#141414] px-2 py-1 text-xs font-mono text-[#b4b4b4] border border-[#262626]">{key.key_prefix}</code></TableCell>
              <TableCell>
                <span className="text-sm font-semibold text-[#f5f5f5]">{usage ? usage.month.toLocaleString() : "0"}</span>
                {usage && usage.week > 0 && <span className="text-xs text-[#666] ml-1.5">({usage.week} this week)</span>}
              </TableCell>
              <TableCell>
                <span className="text-sm font-medium" style={{ color: usage && usage.today > 0 ? "#4ade80" : "#666" }}>{usage ? usage.today : 0}</span>
              </TableCell>
              <TableCell className="text-[#666] text-sm">
                {key.last_used_at ? <div><div>{new Date(key.last_used_at).toLocaleString()}</div>{usage && <div className="text-xs text-[#555] mt-0.5 capitalize">{usage.lastAction.replace(/_/g, " ")}</div>}</div> : "Never"}
              </TableCell>
              <TableCell>{key.is_revoked ? <span className="hb-tag" style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444" }}>Revoked</span> : <span className="hb-tag" style={{ background: "rgba(74,222,128,0.1)", color: "#4ade80" }}>Active</span>}</TableCell>
              <TableCell className="text-right">
                {!key.is_revoked && <button onClick={() => onRevoke(key.id)} disabled={loadingKeyId === key.id} className="text-xs py-1 px-3 rounded-lg border border-red-500/20 text-red-400 bg-red-500/5 hover:bg-red-500/10 transition-colors">Revoke</button>}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
