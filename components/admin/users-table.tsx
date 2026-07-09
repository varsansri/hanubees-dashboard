import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { UserWithKeys } from "./admin-dashboard"

export function UsersTable({ users, currentUserId, loadingUserId, onBan, onUnban }: { users: UserWithKeys[]; currentUserId: string; loadingUserId: string | null; onBan: (id: string) => void; onUnban: (id: string) => void }) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="border-[#262626]">
          <TableHead className="text-[#666] font-medium">Email</TableHead>
          <TableHead className="text-[#666] font-medium">Phone</TableHead>
          <TableHead className="text-[#666] font-medium">Role</TableHead>
          <TableHead className="text-[#666] font-medium">Status</TableHead>
          <TableHead className="text-[#666] font-medium">Keys</TableHead>
          <TableHead className="text-[#666] font-medium">Joined</TableHead>
          <TableHead className="text-[#666] font-medium text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.length === 0 && <TableRow><TableCell colSpan={7} className="text-center text-[#666] py-12">No users yet</TableCell></TableRow>}
        {users.map((user) => (
          <TableRow key={user.id} className="border-[#262626] hover:bg-[#1a1a1a]/50 transition-colors">
            <TableCell className="font-medium text-[#f5f5f5]">{user.email}</TableCell>
            <TableCell className="text-[#b4b4b4]">{user.phone || "—"}</TableCell>
            <TableCell><span className="hb-tag" style={{ background: user.role === "admin" ? "rgba(247,233,108,0.12)" : "rgba(255,255,255,0.05)", color: user.role === "admin" ? "#f7e96c" : "#b4b4b4" }}>{user.role}</span></TableCell>
            <TableCell>{user.is_banned ? <span className="hb-tag" style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444" }}>Banned</span> : <span className="hb-tag" style={{ background: "rgba(74,222,128,0.1)", color: "#4ade80" }}>Active</span>}</TableCell>
            <TableCell className="text-[#b4b4b4]">{user.api_keys.length}</TableCell>
            <TableCell className="text-[#666] text-sm">{new Date(user.created_at).toLocaleDateString()}</TableCell>
            <TableCell className="text-right">
              {user.id === currentUserId ? <span className="text-sm text-[#666]">You</span> :
                user.is_banned ? <button onClick={() => onUnban(user.id)} disabled={loadingUserId === user.id} className="hb-btn hb-btn-secondary text-xs py-1 px-3">Unban</button> :
                  <button onClick={() => onBan(user.id)} disabled={loadingUserId === user.id} className="text-xs py-1 px-3 rounded-lg border border-red-500/20 text-red-400 bg-red-500/5 hover:bg-red-500/10 transition-colors">Ban</button>}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}