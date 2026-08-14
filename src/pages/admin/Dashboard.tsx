import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Loader2,
  Plus,
  RefreshCw,
  TrendingUp,
  Users,
} from 'lucide-react'
import { LineChart, BarsChart, DonutChart, ChartLegend, ChartLegendItem } from '../../components/charts/SimpleCharts'
import { StatCard } from '../../components/ui/StatCard'
import { Card, CardBody, CardHeader, CardTitle } from '../../components/ui/Card'
import { ChartCard } from '../../components/charts/ChartCard'
import { Button } from '../../components/ui/Button'
import { PriorityBadge, StatusBadge } from '../../components/ui/Badge'
import { Avatar } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useTasks } from '../../hooks/useTasks'
import { useEmployees } from '../../hooks/useEmployees'
import {
  computeTaskStats,
  dailyCompletion,
  statusDistribution,
  employeePerformance,
  perfRanking,
} from '../../lib/analytics'
import { activeEmployees } from '../../lib/analytics'
import { formatDate } from '../../lib/utils'
import { seedDemoData } from '../../services/seed.service'

const PIE_COLORS = ['#fbbf24', '#0ea5e9', '#10b981', '#f43f5e', '#94a3b8']

export function AdminDashboardPage() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const { tasks, loading: tasksLoading } = useTasks()
  const { employees, loading: employeesLoading } = useEmployees()
  const [seeding, setSeeding] = useState(false)

  const stats = useMemo(() => computeTaskStats(tasks), [tasks])
  const daily = useMemo(() => dailyCompletion(tasks, 14), [tasks])
  const statusData = useMemo(() => statusDistribution(tasks), [tasks])
  const perf = useMemo(() => employeePerformance(employees, tasks), [employees, tasks])
  const ranking = useMemo(() => perfRanking(employees, tasks).slice(0, 5), [employees, tasks])
  const recent = useMemo(
    () => tasks.filter((t) => !t.deleted).slice(0, 8),
    [tasks],
  )

  const loading = tasksLoading || employeesLoading

  const handleSeed = async () => {
    if (!user) return
    setSeeding(true)
    try {
      const result = await seedDemoData(user.id, user.fullName)
      showToast(
        `Demo data ready: ${result.employeesCreated.length} employees, ${result.tasksCreated.length} tasks created. ${result.skipped.length} employees already existed.`,
        'info',
      )
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load demo data', 'error')
    } finally {
      setSeeding(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Overview</h2>
          <p className="mt-0.5 text-sm text-slate-500">Monitor your team's daily task performance.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" icon={<RefreshCw className="h-4 w-4" />} onClick={() => location.reload()}>
            Refresh
          </Button>
          <Button variant="outline" size="sm" icon={<Loader2 className="h-4 w-4" />} onClick={handleSeed} loading={seeding}>
            Load demo data
          </Button>
          <Link to="/admin/tasks">
            <Button size="sm" icon={<Plus className="h-4 w-4" />}>
              New Task
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total Employees" value={activeEmployees(employees).length} icon={<Users className="h-5 w-5" />} iconClass="bg-indigo-100 text-indigo-600" loading={loading} />
        <StatCard label="Today's Tasks" value={stats.today} icon={<CalendarCheck className="h-5 w-5" />} iconClass="bg-sky-100 text-sky-600" loading={loading} />
        <StatCard label="Completed" value={stats.completed} icon={<CheckCircle2 className="h-5 w-5" />} iconClass="bg-emerald-100 text-emerald-600" loading={loading} />
        <StatCard label="Pending" value={stats.pending} icon={<Clock className="h-5 w-5" />} iconClass="bg-amber-100 text-amber-600" loading={loading} />
        <StatCard label="Overdue" value={stats.overdue} icon={<AlertTriangle className="h-5 w-5" />} iconClass="bg-rose-100 text-rose-600" loading={loading} />
        <StatCard label="Completion Rate" value={`${stats.completionRate}%`} icon={<TrendingUp className="h-5 w-5" />} iconClass="bg-violet-100 text-violet-600" loading={loading} />
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-3">
        <ChartCard title="Daily Task Completion" subtitle="Created vs completed, last 14 days" className="lg:col-span-2">
          {loading ? (
            <div className="h-64 animate-pulse rounded-lg bg-slate-100" />
          ) : (
            <div>
              <LineChart
                data={daily}
                keys={[
                  { key: 'created', name: 'Created', color: '#6366f1' },
                  { key: 'completed', name: 'Completed', color: '#10b981' },
                ]}
              />
              <ChartLegend>
                <ChartLegendItem color="#6366f1" label="Created" />
                <ChartLegendItem color="#10b981" label="Completed" />
              </ChartLegend>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Pending vs Completed" subtitle="Current task status distribution">
          {loading ? (
            <div className="h-64 animate-pulse rounded-lg bg-slate-100" />
          ) : (
            <DonutChart data={statusData} colors={PIE_COLORS} />
          )}
        </ChartCard>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <ChartCard title="Employee Performance" subtitle="Tasks completed per employee" className="lg:col-span-2">
          {loading ? (
            <div className="h-64 animate-pulse rounded-lg bg-slate-100" />
          ) : (
            <div>
              <BarsChart
                data={perf.map((p) => ({ label: p.name.split(' ')[0], completed: p.completed, overdue: p.overdue }))}
                keys={[
                  { key: 'completed', name: 'Completed', color: '#10b981' },
                  { key: 'overdue', name: 'Overdue', color: '#f43f5e' },
                ]}
              />
              <ChartLegend>
                <ChartLegendItem color="#10b981" label="Completed" />
                <ChartLegendItem color="#f43f5e" label="Overdue" />
              </ChartLegend>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Top Performers" subtitle="Ranking by completion rate">
          <div className="space-y-3">
            {ranking.length === 0 && <p className="py-8 text-center text-sm text-slate-400">No employee data yet.</p>}
            {ranking.map((r, i) => (
              <div key={r.employeeId} className="flex items-center gap-3">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${i === 0 ? 'bg-amber-100 text-amber-700' : i === 1 ? 'bg-slate-200 text-slate-600' : i === 2 ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-500'}`}>
                  {i + 1}
                </span>
                <Avatar name={r.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-800">{r.name}</p>
                  <p className="text-[11px] text-slate-400">{r.completed}/{r.total} tasks completed</p>
                </div>
                <span className="text-sm font-bold text-emerald-600">{r.completionRate}%</span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Recent tasks */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Tasks</CardTitle>
          <Link to="/admin/tasks" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
            View all
          </Link>
        </CardHeader>
        <CardBody className="p-0">
          {loading ? (
            <div className="space-y-0 divide-y divide-slate-100">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4">
                  <div className="h-3 w-40 animate-pulse rounded bg-slate-200" />
                  <div className="h-3 w-24 animate-pulse rounded bg-slate-200" />
                  <div className="h-6 w-16 animate-pulse rounded-full bg-slate-200" />
                </div>
              ))}
            </div>
          ) : recent.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-sm font-medium text-slate-500">No tasks yet.</p>
              <p className="text-xs text-slate-400">Create your first task or load demo data.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    <th className="px-5 py-3">Task</th>
                    <th className="px-5 py-3">Employee</th>
                    <th className="px-5 py-3">Priority</th>
                    <th className="px-5 py-3">Due date</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Progress</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {recent.map((t) => (
                    <tr key={t.id} className="transition hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <Link to={`/admin/tasks/${t.id}`} className="font-semibold text-slate-800 hover:text-indigo-600">
                          {t.title}
                        </Link>
                        <p className="text-xs text-slate-400">{t.department}</p>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <Avatar name={t.assignedToName} size="sm" />
                          <span className="font-medium text-slate-700">{t.assignedToName}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3"><PriorityBadge value={t.priority} /></td>
                      <td className="px-5 py-3 text-slate-600">{formatDate(t.dueDate)}</td>
                      <td className="px-5 py-3"><StatusBadge value={t.status} /></td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full rounded-full bg-indigo-500" style={{ width: `${t.progress}%` }} />
                          </div>
                          <span className="text-xs font-bold text-slate-600">{t.progress}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
