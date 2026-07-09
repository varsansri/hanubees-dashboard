"use client"

import { UsageStat } from "./admin-dashboard"

export function ActivityChart({ usageStats }: { usageStats: UsageStat[] }) {
  const statsByAction = usageStats.reduce((acc, stat) => { acc[stat.action] = (acc[stat.action] || 0) + 1; return acc }, {} as Record<string, number>)

  const dailyStats = usageStats.reduce((acc, stat) => { const day = new Date(stat.created_at).toLocaleDateString(); acc[day] = (acc[day] || 0) + 1; return acc }, {} as Record<string, number>)

  const sortedDays = Object.entries(dailyStats).sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime()).slice(-14)
  const maxCount = Math.max(...Object.values(dailyStats), 1)

  if (Object.keys(statsByAction).length === 0) return <p className="text-sm text-[#666] text-center py-8">No activity recorded yet.</p>

  return (
    <div className="space-y-6">
      {/* Action breakdown cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries(statsByAction).map(([action, count]) => (
          <div key={action} className="hb-card-static p-4">
            <p className="text-xs text-[#666] uppercase tracking-wide font-medium capitalize">{action.replace(/_/g, " ")}</p>
            <p className="mt-1 text-2xl font-bold text-[#f5f5f5]">{count}</p>
          </div>
        ))}
      </div>

      {/* Daily bar chart */}
      <div>
        <h4 className="mb-4 text-sm font-medium text-[#b4b4b4]">Daily Activity (Last 14 Days)</h4>
        <div className="flex items-end gap-2 overflow-x-auto pb-2">
          {sortedDays.map(([day, count]) => (
            <div key={day} className="flex flex-col items-center gap-1 min-w-[40px]">
              <div className="w-full rounded-sm bg-[#f7e96c]/20 transition-all hover:bg-[#f7e96c]/30" style={{ height: `${Math.max((count / maxCount) * 120, 4)}px` }} />
              <span className="text-[10px] text-[#666]">{new Date(day).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
              <span className="text-xs font-medium text-[#b4b4b4]">{count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}