import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ApiKey } from "./user-dashboard"

export function KeyList({ keys, onRevoke, revokingId }: { keys: ApiKey[]; onRevoke: (id: string) => void; revokingId: string | null }) {
  if (keys.length === 0) return <p className="text-sm text-[#666] text-center py-8">No API keys yet. Create one above.</p>
  return (
    <Table>
      <TableHeader>
        <TableRow className="border-[#262626]">
          <TableHead className="text-[#666] font-medium">Name</TableHead>
          <TableHead className="text-[#666] font-medium">Prefix</TableHead>
          <TableHead className="text-[#666] font-medium">Status</TableHead>
          <TableHead className="text-[#666] font-medium">Last Used</TableHead>
          <TableHead className="text-[#666] font-medium">Created</TableHead>
          <TableHead className="text-[#666] font-medium text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {keys.map((key) => (
          <TableRow key={key.id} className="border-[#262626] hover:bg-[#1a1a1a]/50 transition-colors">
            <TableCell className="font-medium text-[#f5f5f5]">{key.name}</TableCell>
            <TableCell><code className="rounded-lg bg-[#141414] px-2 py-1 text-xs font-mono text-[#b4b4b4] border border-[#262626]">{key.key_prefix}</code></TableCell>
            <TableCell>{key.is_revoked ? <span className="hb-tag" style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444" }}>Revoked</span> : <span className="hb-tag" style={{ background: "rgba(74,222,128,0.1)", color: "#4ade80" }}>Active</span>}</TableCell>
            <TableCell className="text-[#666] text-sm">{key.last_used_at ? new Date(key.last_used_at).toLocaleString() : "Never"}</TableCell>
            <TableCell className="text-[#666] text-sm">{new Date(key.created_at).toLocaleDateString()}</TableCell>
            <TableCell className="text-right">
              {!key.is_revoked && <button onClick={() => onRevoke(key.id)} disabled={revokingId === key.id} className="text-xs py-1 px-3 rounded-lg border border-red-500/20 text-red-400 bg-red-500/5 hover:bg-red-500/10 transition-colors">Revoke</button>}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}