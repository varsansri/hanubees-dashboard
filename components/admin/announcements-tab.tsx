"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "sonner"
import { getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement } from "@/app/admin/actions"
import { useRouter } from "next/navigation"

type Announcement = {
  id: string
  title: string | null
  message: string
  type: string
  display_mode: string
  duration: number
  frequency: string
  is_active: boolean
  starts_at: string | null
  expires_at: string | null
  target_api_key_ids: string[] | null
  created_at: string
}

type KeyOption = { id: string; name: string; prefix: string; email: string }

const TYPE_LABELS: Record<string, string> = { info: "Info", warning: "Warning", critical: "Critical" }
const TYPE_COLORS: Record<string, string> = { info: "#f7e96c", warning: "#f97316", critical: "#ef4444" }
const MODE_LABELS: Record<string, string> = { popup: "Popup (center)", banner: "Banner (auto-hide)", persistent_banner: "Persistent Bar" }
const FREQ_LABELS: Record<string, string> = { once: "Once ever", per_session: "Per session", always: "Every startup" }

export function AnnouncementsTab({ initial, allKeys }: { initial: Announcement[]; allKeys: KeyOption[] }) {
  const router = useRouter()
  const [announcements, setAnnouncements] = useState<Announcement[]>(initial)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Announcement | null>(null)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    title: "",
    message: "",
    type: "info",
    display_mode: "popup",
    duration: 4,
    frequency: "once",
    is_active: false,
    starts_at: "",
    expires_at: "",
    targetAllUsers: true,
    selectedKeyIds: [] as string[],
  })

  function resetForm() {
    setForm({ title: "", message: "", type: "info", display_mode: "popup", duration: 4, frequency: "once", is_active: false, starts_at: "", expires_at: "", targetAllUsers: true, selectedKeyIds: [] })
    setEditing(null)
    setShowForm(false)
  }

  function editAnnouncement(a: Announcement) {
    setForm({
      title: a.title || "",
      message: a.message,
      type: a.type,
      display_mode: a.display_mode,
      duration: a.duration,
      frequency: a.frequency,
      is_active: a.is_active,
      starts_at: a.starts_at || "",
      expires_at: a.expires_at || "",
      targetAllUsers: !a.target_api_key_ids || a.target_api_key_ids.length === 0,
      selectedKeyIds: a.target_api_key_ids || [],
    })
    setEditing(a)
    setShowForm(true)
  }

  async function handleSave() {
    if (!form.message.trim()) return toast.error("Message is required")
    setSaving(true)
    try {
      const payload = {
        title: form.title || undefined,
        message: form.message,
        type: form.type,
        display_mode: form.display_mode,
        duration: form.duration,
        frequency: form.frequency,
        is_active: form.is_active,
        starts_at: form.starts_at || undefined,
        expires_at: form.expires_at || undefined,
        target_api_key_ids: form.targetAllUsers ? null : form.selectedKeyIds,
      }
      if (editing) {
        await updateAnnouncement(editing.id, payload)
        toast.success("Announcement updated")
      } else {
        await createAnnouncement(payload)
        toast.success("Announcement created")
      }
      resetForm()
      setAnnouncements(await getAnnouncements())
      router.refresh()
    } catch (e: any) { toast.error(e.message) } finally { setSaving(false) }
  }

  async function handleDelete(id: string) {
    try { await deleteAnnouncement(id); toast.success("Deleted"); setAnnouncements(await getAnnouncements()); router.refresh() } catch (e: any) { toast.error(e.message) }
  }

  async function handleToggleActive(id: string, current: boolean) {
    try { await updateAnnouncement(id, { is_active: !current }); toast.success(current ? "Deactivated" : "Activated"); setAnnouncements(await getAnnouncements()); router.refresh() } catch (e: any) { toast.error(e.message) }
  }

  function toggleKey(keyId: string) {
    setForm((f) => ({
      ...f,
      selectedKeyIds: f.selectedKeyIds.includes(keyId)
        ? f.selectedKeyIds.filter((id) => id !== keyId)
        : [...f.selectedKeyIds, keyId],
    }))
  }

  const active = announcements.find((a) => a.is_active)

  return (
    <div className="space-y-6">
      {active && (
        <div className="hb-card-static p-5" style={{ borderLeft: `3px solid ${TYPE_COLORS[active.type]}` }}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="hb-tag text-xs" style={{ background: `${TYPE_COLORS[active.type]}20`, color: TYPE_COLORS[active.type] }}>LIVE</span>
              {active.target_api_key_ids && active.target_api_key_ids.length > 0 && (
                <span className="hb-tag text-xs" style={{ background: "rgba(247,233,108,0.1)", color: "#f7e96c" }}>Targeted ({active.target_api_key_ids.length} keys)</span>
              )}
            </div>
            <span className="text-xs text-[#666]">{MODE_LABELS[active.display_mode]} · {FREQ_LABELS[active.frequency]} · {active.duration === 0 ? "manual dismiss" : `${active.duration}s`}</span>
          </div>
          <p className="text-sm font-semibold text-[#f5f5f5]">{active.title || "Untitled"}</p>
          <p className="text-sm text-[#b4b4b4] mt-1">{active.message}</p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-[#f5f5f5]">Announcements</h3>
          <p className="text-sm text-[#666]">Messages shown to CLI users on startup</p>
        </div>
        {!showForm && (
          <button onClick={() => setShowForm(true)} className="hb-btn hb-btn-primary text-sm">New Announcement</button>
        )}
      </div>

      {showForm && (
        <div className="hb-card-static p-6 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-xs text-[#666] uppercase tracking-wide font-medium block mb-1">Title (optional)</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Maintenance Notice" className="hb-input w-full" />
            </div>
            <div>
              <label className="text-xs text-[#666] uppercase tracking-wide font-medium block mb-1">Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="hb-input w-full">
                <option value="info">Info (yellow)</option>
                <option value="warning">Warning (orange)</option>
                <option value="critical">Critical (red)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs text-[#666] uppercase tracking-wide font-medium block mb-1">Message</label>
            <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Message shown to users..." rows={3} className="hb-input w-full resize-none" />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="text-xs text-[#666] uppercase tracking-wide font-medium block mb-1">Display Mode</label>
              <select value={form.display_mode} onChange={(e) => setForm({ ...form, display_mode: e.target.value })} className="hb-input w-full">
                <option value="popup">Popup (center overlay)</option>
                <option value="banner">Banner (auto-hide)</option>
                <option value="persistent_banner">Persistent Bar</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-[#666] uppercase tracking-wide font-medium block mb-1">Duration (0=permanent)</label>
              <input type="number" min={0} max={60} value={form.duration} onChange={(e) => setForm({ ...form, duration: parseInt(e.target.value) || 0 })} className="hb-input w-full" />
            </div>
            <div>
              <label className="text-xs text-[#666] uppercase tracking-wide font-medium block mb-1">Frequency</label>
              <select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} className="hb-input w-full">
                <option value="once">Once ever</option>
                <option value="per_session">Per session</option>
                <option value="always">Every startup</option>
              </select>
            </div>
          </div>

          {/* Targeting */}
          <div className="space-y-3">
            <label className="text-xs text-[#666] uppercase tracking-wide font-medium block">Target Audience</label>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="target" checked={form.targetAllUsers} onChange={() => setForm({ ...form, targetAllUsers: true })} />
                <span className="text-sm text-[#b4b4b4]">All users</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="target" checked={!form.targetAllUsers} onChange={() => setForm({ ...form, targetAllUsers: false })} />
                <span className="text-sm text-[#b4b4b4]">Specific API keys</span>
              </label>
            </div>

            {!form.targetAllUsers && (
              <div className="border border-[#262626] rounded-lg p-3 max-h-40 overflow-y-auto space-y-1">
                {allKeys.length === 0 && <p className="text-sm text-[#666]">No active keys found.</p>}
                {allKeys.map((key) => (
                  <label key={key.id} className="flex items-center gap-2 cursor-pointer hover:bg-[#1a1a1a] px-2 py-1 rounded">
                    <input
                      type="checkbox"
                      checked={form.selectedKeyIds.includes(key.id)}
                      onChange={() => toggleKey(key.id)}
                    />
                    <span className="text-sm text-[#f5f5f5]">{key.name}</span>
                    <code className="text-xs text-[#666]">{key.prefix}...</code>
                    <span className="text-xs text-[#555] ml-auto">{key.email}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-xs text-[#666] uppercase tracking-wide font-medium block mb-1">Start At (optional)</label>
              <input type="datetime-local" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} className="hb-input w-full" />
            </div>
            <div>
              <label className="text-xs text-[#666] uppercase tracking-wide font-medium block mb-1">Expire At (optional)</label>
              <input type="datetime-local" value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} className="hb-input w-full" />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
              <span className="text-sm text-[#b4b4b4]">Activate immediately (deactivates others)</span>
            </label>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button onClick={handleSave} disabled={saving} className="hb-btn hb-btn-primary text-sm">{saving ? "Saving..." : editing ? "Update" : "Create"}</button>
            <button onClick={resetForm} className="hb-btn hb-btn-secondary text-sm">Cancel</button>
          </div>
        </div>
      )}

      <div className="hb-card-static p-6">
        <Table>
          <TableHeader>
            <TableRow className="border-[#262626]">
              <TableHead className="text-[#666] font-medium">Title</TableHead>
              <TableHead className="text-[#666] font-medium">Message</TableHead>
              <TableHead className="text-[#666] font-medium">Target</TableHead>
              <TableHead className="text-[#666] font-medium">Type</TableHead>
              <TableHead className="text-[#666] font-medium">Mode</TableHead>
              <TableHead className="text-[#666] font-medium">Freq</TableHead>
              <TableHead className="text-[#666] font-medium">Duration</TableHead>
              <TableHead className="text-[#666] font-medium">Status</TableHead>
              <TableHead className="text-[#666] font-medium text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {announcements.length === 0 && (
              <TableRow><TableCell colSpan={9} className="text-center text-[#666] py-8">No announcements yet</TableCell></TableRow>
            )}
            {announcements.map((a) => (
              <TableRow key={a.id} className="border-[#262626] hover:bg-[#1a1a1a]/50 transition-colors">
                <TableCell className="font-medium text-[#f5f5f5] text-sm">{a.title || "Untitled"}</TableCell>
                <TableCell className="text-[#b4b4b4] text-sm max-w-[160px] truncate">{a.message}</TableCell>
                <TableCell className="text-[#666] text-xs">
                  {a.target_api_key_ids && a.target_api_key_ids.length > 0
                    ? `${a.target_api_key_ids.length} keys`
                    : "Everyone"}
                </TableCell>
                <TableCell>
                  <span className="hb-tag text-xs capitalize" style={{ background: `${TYPE_COLORS[a.type]}20`, color: TYPE_COLORS[a.type] }}>{TYPE_LABELS[a.type]}</span>
                </TableCell>
                <TableCell className="text-[#666] text-xs">{MODE_LABELS[a.display_mode]}</TableCell>
                <TableCell className="text-[#666] text-xs">{FREQ_LABELS[a.frequency]}</TableCell>
                <TableCell className="text-[#666] text-xs">{a.duration === 0 ? "∞" : `${a.duration}s`}</TableCell>
                <TableCell>
                  {a.is_active ? (
                    <span className="hb-tag text-xs" style={{ background: "rgba(74,222,128,0.1)", color: "#4ade80" }}>Active</span>
                  ) : (
                    <span className="hb-tag text-xs" style={{ background: "rgba(255,255,255,0.05)", color: "#666" }}>Inactive</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button onClick={() => handleToggleActive(a.id, a.is_active)} className="text-xs py-1 px-2 rounded-lg border border-[#262626] text-[#b4b4b4] hover:bg-[#1a1a1a] transition-colors">{a.is_active ? "Off" : "On"}</button>
                    <button onClick={() => editAnnouncement(a)} className="text-xs py-1 px-2 rounded-lg border border-[#262626] text-[#b4b4b4] hover:bg-[#1a1a1a] transition-colors">Edit</button>
                    <button onClick={() => handleDelete(a.id)} className="text-xs py-1 px-2 rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-colors">Del</button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
