import { useMemo } from 'react'
import { AlertTriangle, CheckCircle2, ClipboardCheck, Clock, Trophy } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Avatar, EmptyState, ProgressBar } from '../../components/ui'
import { StatCard } from '../../components/ui/StatCard'
import { useTasks } from '../../hooks/useTasks'
import { useEmployees } from '../../hooks/useEmployees'
import { computePerfRanking, getPerfBreakdown } from '../../lib/analytics'

export function AdminPerformancePage() {
  const { tasks, loading } = useTasks()
  const { employees } = useEmployees()

  const breakdown = useMemo(() => getPerfBreakdown(tasks), [tasks])
  const ranking = useMemo(() => computePerfRanking(tasks, employees), [tasks, employees])

  const stats = useMemo(
    () => [
      { label: 'Team average', value: `${breakdown.completedRate}%`, icon: <ClipboardCheck className="h-4 w-4" /> },
      { label: 'On-time completion', value: `${breakdown.onTimeRate}%`, icon: <CheckCircle2 className="h-4 w-4" /> },
      { label: 'In progress', value: String(breakdown.inProgress), icon: <Clock className="h-4 w-4" /> },
      { label: 'Overdue', value: String(breakdown.overdue), icon: <AlertTriangle className="h-4 w-4" /> },
    ],
    [breakdown],
  )

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-40 animate-pulse rounded-2xl bg-slate-200" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Performance</h2>
        <p className="mt-0.5 text-sm text-slate-500">Team productivity and task completion analytics.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} />
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <div className="mb-4 flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-500" />
            <h3 className="text-lg font-bold text-slate-900">Leaderboard</h3>
          </div>
          {ranking.length === 0 ? (
            <EmptyState icon={<Trophy className="h-6 w-6" />} title="No employees yet" />
          ) : (
            <div className="space-y-3">
              {ranking.map((r, i) => (
                <div key={r.employeeId} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${i === 0 ? 'bg-amber-100 text-amber-700' : i === 1 ? 'bg-slate-200 text-slate-600' : i === 2 ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-500'}`}>
                    {i + 1}
                  </span>
                  <Avatar name={r.employeeName} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-800">{r.employeeName}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <ProgressBar value={r.score} className="flex-1" />
                      <span className="text-xs font-bold text-slate-600">{r.score}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <h3 className="mb-4 text-lg font-bold text-slate-900">Category averages</h3>
          <div className="space-y-4">
            {[
              { label: 'Completed', value: breakdown.completedRate },
              { label: 'On time', value: breakdown.onTimeRate },
              { label: 'High priority completed', value: breakdown.highPriorityRate },
            ].map((item) => (
              <div key={item.label}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-700">{item.label}</span>
                  <span className="font-bold text-slate-900">{item.value}%</span>
                </div>
                <ProgressBar value={item.value} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
