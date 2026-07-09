import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { UsageLog } from "./user-dashboard"

export function UsageList({ logs }: { logs: UsageLog[] }) {
  if (logs.length === 0) return <p className="text-sm text-[#666] text-center py-8">No usage yet. Start using the CLI.</p>
  return (
    <Table>
      <TableHeader>
        <TableRow className="border-[#262626]">
          <TableHead className="text-[#666] font-medium">Action</TableHead>
          <TableHead className="text-[#666] font-medium">Time</TableHead>
          <TableHead className="text-[#666] font-medium">Details</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {logs.map((log) => (
          <TableRow key={log.id} className="border-[#262626] hover:bg-[#1a1a1a]/50 transition-colors">
            <TableCell className="font-medium text-[#f5f5f5] capitalize">{log.action.replace(/_/g, " ")}</TableCell>
            <TableCell className="text-[#666] text-sm">{new Date(log.created_at).toLocaleString()}</TableCell>
            <TableCell><code className="rounded-lg bg-[#141414] px-2 py-1 text-xs font-mono text-[#666] border border-[#262626]">{JSON.stringify(log.metadata).slice(0, 60)}{JSON.stringify(log.metadata).length > 60 ? "..." : ""}</code></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}