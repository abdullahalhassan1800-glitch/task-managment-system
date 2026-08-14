import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, CheckCircle2, Clock, ListChecks, TrendingUp } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Avatar, EmptyState, ProgressBar } from '../../components/ui'
import { StatCard } from '../../components/ui/StatCard'
import { TaskCard } from '../../components/task/TaskCard'
import { useTasks } from '../../hooks/useTasks'
import { useAuth } from '../../context/AuthContext'
import { formatDate } from '../../lib/utils'

export function EmployeeDashboardPage() {
  const { user } = useAuth()
  const { tasks, loading } = useTasks(user!.employeeId)

  const stats = useMemo(() => {
    const today = new Date()
    const todayKey = today.toISOString().slice(0, 10)
    const active = tasks.filter((t) => !t.deleted && (t.status === 'pending' || t.status === 'in_progress'))
    const doneToday = tasks.filter((t) => !t.deleted && t.status === 'completed' && (t.completedAt?.slice(0, 10) ?? '') === todayKey)
    const overdue = active.filter((t) => t.dueDate && t.dueDate < todayKey)
    const completed = tasks.filter((t) => !t.deleted && t.status === 'completed')
    const progress = completed.length > 0 ? Math.round((completed.length / tasks.filter((t) => !t.deleted).length) * 100) : 0
    return {
      active: active.length,
      doneToday: doneToday.length,
      overdue: overdue.length,
      progress,
    }
  }, [tasks])

  const greeting = useMemo(() => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }, [])

  const urgent = useMemo(
    () => tasks.filter((t) => !t.deleted && t.status !== 'completed' && t.priority === 'urgent').slice(0, 3),
    [tasks],
  )
  const dueSoon = useMemo(
    () =>
      tasks
        .filter((t) => !t.deleted && t.status !== 'completed' && t.dueDate)
        .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''))
        .slice(0, 4),
    [tasks],
  )
  const recent = useMemo(
    () =>
      tasks
        .filter((t) => !t.deleted)
        .sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''))
        .slice(0, 4),
    [tasks],
  )

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Avatar name={user!.fullName} />
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{greeting}, {user!.fullName.split(' ')[0]}</h2>
          <p className="text-sm text-slate-500">Here is what needs your attention today.</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<ListChecks className="h-4 w-4" />} label="Active tasks" value={String(stats.active)} />
        <StatCard icon={<CheckCircle2 className="h-4 w-4" />} label="Completed today" value={String(stats.doneToday)} />
        <StatCard icon={<Clock className="h-4 w-4" />} label="Overdue" value={String(stats.overdue)} />
        <StatCard icon={<TrendingUp className="h-4 w-4" />} label="Completion" value={`${stats.progress}%`} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">Due soon</h3>
            <Link to="/employee/calendar" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">View calendar</Link>
          </div>
          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100" />)}
            </div>
          ) : dueSoon.length === 0 ? (
            <EmptyState icon={<CalendarClock className="h-6 w-6" />} title="Nothing due soon" />
          ) : (
            <div className="space-y-2">
              {dueSoon.map((t) => (
                <div key={t.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                  <div className="min-w-0 flex-1">
                    <Link to={`/employee/tasks/${t.id}`} className="block truncate text-sm font-bold text-slate-800 hover:text-indigo-600">
                      {t.title}
                    </Link>
                    <p className="text-xs text-slate-500">Due {formatDate(t.dueDate)}{t.dueTime ? ` at ${t.dueTime}` : ''}</p>
                  </div>
                  <ProgressBar value={t.progress} className="w-20" />
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">Urgent</h3>
            <Link to="/employee/tasks" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">All tasks</Link>
          </div>
          {urgent.length === 0 ? (
            <EmptyState icon={<CalendarClock className="h-6 w-6" />} title="No urgent tasks" description="Nothing needs your immediate attention." />
          ) : (
            <div className="space-y-2">
              {urgent.map((t) => (
                <TaskCard key={t.id} task={t} basePath="/employee" compact />
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Recently updated</h3>
          <Link to="/employee/tasks" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">View all</Link>
        </div>
        {recent.length === 0 ? (
          <EmptyState icon={<ListChecks className="h-6 w-6" />} title="No tasks yet" description="Tasks assigned to you will appear here." />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {recent.map((t) => (
              <TaskCard key={t.id} task={t} basePath="/employee" />
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
