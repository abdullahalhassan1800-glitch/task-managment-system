import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Briefcase, CalendarDays, Mail, Phone, Tag } from 'lucide-react'
import { Card, CardBody, CardHeader, CardTitle } from '../../components/ui/Card'
import { Avatar, EmptyState, ProgressBar } from '../../components/ui'
import { Spinner } from '../../components/ui/Spinner'
import { PriorityBadge, StatusBadge } from '../../components/ui/Badge'
import { StatCard } from '../../components/ui/StatCard'
import { useEmployees } from '../../hooks/useEmployees'
import { useTasks } from '../../hooks/useTasks'
import { computeTaskStats } from '../../lib/analytics'
import { formatDate } from '../../lib/utils'

export function AdminEmployeeDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const { employees, loading } = useEmployees()
  const { tasks } = useTasks()

  const employee = useMemo(() => employees.find((e) => e.id === id), [employees, id])

  const myTasks = useMemo(
    () => (employee ? tasks.filter((t) => !t.deleted && t.assignedTo === employee.id) : []),
    [tasks, employee],
  )
  const stats = useMemo(() => computeTaskStats(myTasks), [myTasks])

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner className="h-7 w-7" />
      </div>
    )
  }

  if (!employee) {
    return (
      <EmptyState
        title="Employee not found"
        description="The employee you are looking for does not exist."
        action={<Link to="/admin/employees"><ArrowLeft className="mr-1 inline h-4 w-4" /> Back to employees</Link>}
      />
    )
  }

  return (
    <div className="space-y-5">
      <Link to="/admin/employees" className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800">
        <ArrowLeft className="h-4 w-4" /> Back to employees
      </Link>

      <Card>
        <CardBody>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar name={employee.fullName} photo={employee.profilePhoto} size="xl" />
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold text-slate-900">{employee.fullName}</h2>
              <p className="text-sm text-slate-500">{employee.designation} · {employee.department}</p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                <span className="flex items-center gap-1.5"><Mail className="h-4 w-4 text-slate-400" /> {employee.email}</span>
                <span className="flex items-center gap-1.5"><Phone className="h-4 w-4 text-slate-400" /> {employee.phone}</span>
                <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-slate-400" /> Joined {formatDate(employee.joiningDate)}</span>
              </div>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${employee.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
              {employee.status.toUpperCase()}
            </span>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <StatCard label="Total Tasks" value={stats.total} icon={<Briefcase className="h-5 w-5" />} iconClass="bg-indigo-100 text-indigo-600" />
        <StatCard label="Completed" value={stats.completed} icon={<Tag className="h-5 w-5" />} iconClass="bg-emerald-100 text-emerald-600" />
        <StatCard label="Pending" value={stats.pending} icon={<Tag className="h-5 w-5" />} iconClass="bg-amber-100 text-amber-600" />
        <StatCard label="Overdue" value={stats.overdue} icon={<Tag className="h-5 w-5" />} iconClass="bg-rose-100 text-rose-600" />
        <StatCard label="Rate" value={`${stats.completionRate}%`} icon={<Tag className="h-5 w-5" />} iconClass="bg-violet-100 text-violet-600" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Assigned Tasks ({myTasks.length})</CardTitle>
        </CardHeader>
        <CardBody className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-3">Task</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Due date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {myTasks.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-400">
                      No tasks assigned yet.
                    </td>
                  </tr>
                )}
                {myTasks.map((t) => (
                  <tr key={t.id} className="transition hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <Link to={`/admin/tasks/${t.id}`} className="font-semibold text-slate-800 hover:text-indigo-600">
                        {t.title}
                      </Link>
                    </td>
                    <td className="px-5 py-3"><PriorityBadge value={t.priority} /></td>
                    <td className="px-5 py-3 text-slate-600">{formatDate(t.dueDate)}</td>
                    <td className="px-5 py-3"><StatusBadge value={t.status} /></td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <ProgressBar value={t.progress} className="w-20" />
                        <span className="text-xs font-bold text-slate-600">{t.progress}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
