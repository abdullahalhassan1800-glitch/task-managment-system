import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ListChecks } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { PriorityBadge, StatusBadge } from '../../components/ui/Badge'
import { EmptyState, ProgressBar } from '../../components/ui'
import { TaskFiltersBar } from '../../components/task/TaskFiltersBar'
import { useTasks } from '../../hooks/useTasks'
import { useAuth } from '../../context/AuthContext'
import { filterAndSortTasks } from '../../lib/tasks'
import { formatDate } from '../../lib/utils'
import type { TaskFilters } from '../../types'

const initialFilters: TaskFilters = {
  search: '',
  employee: '',
  department: '',
  status: '',
  priority: '',
  taskType: '',
  from: '',
  to: '',
  sort: 'deadline',
}

export function EmployeeTasksPage() {
  const { user } = useAuth()
  const { tasks, loading } = useTasks(user!.employeeId)
  const [filters, setFilters] = useState<TaskFilters>(initialFilters)

  const filtered = useMemo(() => filterAndSortTasks(tasks, filters), [tasks, filters])

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">My Tasks</h2>
        <p className="mt-0.5 text-sm text-slate-500">{filtered.length} tasks shown.</p>
      </div>

      <TaskFiltersBar filters={filters} onChange={setFilters} employees={[]} departments={[]} hideEmployee hideDepartment />

      {loading ? (
        <Card className="p-0">
          <div className="space-y-0 divide-y divide-slate-100">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-4">
                <div className="h-3 w-44 animate-pulse rounded bg-slate-200" />
                <div className="h-6 w-20 animate-pulse rounded-full bg-slate-200" />
              </div>
            ))}
          </div>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState icon={<ListChecks className="h-6 w-6" />} title="No tasks found" description="Try adjusting filters." />
        </Card>
      ) : (
        <Card className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-3">Task</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Due date</th>
                  <th className="px-5 py-3">Progress</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((t) => (
                  <tr key={t.id} className="transition hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <Link to={`/employee/tasks/${t.id}`} className="font-semibold text-slate-800 hover:text-indigo-600">
                        {t.title}
                      </Link>
                      <p className="text-xs text-slate-400">{t.description?.slice(0, 60)}{(t.description?.length ?? 0) > 60 ? '…' : ''}</p>
                    </td>
                    <td className="px-5 py-3"><PriorityBadge value={t.priority} /></td>
                    <td className="px-5 py-3 text-slate-600">{formatDate(t.dueDate)}{t.dueTime ? ` · ${t.dueTime}` : ''}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <ProgressBar value={t.progress} className="w-16" />
                        <span className="text-xs font-bold text-slate-600">{t.progress}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-3"><StatusBadge value={t.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
