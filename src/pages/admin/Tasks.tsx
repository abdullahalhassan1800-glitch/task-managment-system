import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Copy, ListChecks, Pencil, Plus, Trash2 } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { PriorityBadge, StatusBadge } from '../../components/ui/Badge'
import { Avatar, EmptyState, ProgressBar } from '../../components/ui'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { TaskFiltersBar } from '../../components/task/TaskFiltersBar'
import { TaskFormModal } from '../../components/task/TaskFormModal'
import { useTasks } from '../../hooks/useTasks'
import { useEmployees } from '../../hooks/useEmployees'
import { useSettings } from '../../hooks/useSettings'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { createTask, deleteTask, duplicateTask, updateTask } from '../../services/task.service'
import { uploadAttachment } from '../../services/attachment.service'
import { filterAndSortTasks } from '../../lib/tasks'
import { formatDate } from '../../lib/utils'
import type { Task, TaskFilters } from '../../types'
import type { TaskFormValues } from '../../components/task/TaskFormModal'

const initialFilters: TaskFilters = {
  search: '',
  employee: '',
  department: '',
  status: '',
  priority: '',
  taskType: '',
  from: '',
  to: '',
  sort: 'newest',
}

export function AdminTasksPage() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const { tasks, loading } = useTasks()
  const { employees } = useEmployees()
  const { settings } = useSettings()

  const [filters, setFilters] = useState<TaskFilters>(initialFilters)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Task | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState<Task | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const departments = settings?.departments ?? []
  const filtered = useMemo(() => filterAndSortTasks(tasks, filters), [tasks, filters])

  const handleCreate = async (values: TaskFormValues, files: File[]) => {
    setSubmitting(true)
    try {
      const task = await createTask({
        title: values.title,
        description: values.description,
        assignedTo: values.assignedTo,
        assignedToName: values.assignedToName,
        assignedToUid: employees.find((e) => e.id === values.assignedTo)?.uid,
        assignedBy: user!.id,
        assignedByName: user!.fullName,
        department: values.department,
        priority: values.priority,
        status: 'pending',
        taskType: values.taskType,
        startDate: values.startDate,
        dueDate: values.dueDate,
        dueTime: values.dueTime,
        estimatedHours: values.estimatedHours,
        checklist: values.checklist,
        notes: values.notes,
      })
      for (const file of files) {
        await uploadAttachment({ taskId: task.id, file, uploadedBy: user!.id, uploadedByName: user!.fullName })
      }
      showToast('Task created')
      setModalOpen(false)
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not create task', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = async (values: TaskFormValues, files: File[]) => {
    if (!editing) return
    setSubmitting(true)
    try {
      await updateTask(
        editing.id,
        {
          title: values.title,
          description: values.description,
          assignedTo: values.assignedTo,
          assignedToName: values.assignedToName,
          department: values.department,
          priority: values.priority,
          taskType: values.taskType,
          startDate: values.startDate,
          dueDate: values.dueDate,
          dueTime: values.dueTime,
          estimatedHours: values.estimatedHours,
          checklist: values.checklist,
          notes: values.notes,
        },
        user!.id,
        user!.fullName,
      )
      for (const file of files) {
        await uploadAttachment({ taskId: editing.id, file, uploadedBy: user!.id, uploadedByName: user!.fullName })
      }
      showToast('Task updated')
      setModalOpen(false)
      setEditing(null)
    } catch {
      showToast('Could not update task', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDuplicate = async (task: Task) => {
    await duplicateTask(task.id, user!.id, user!.fullName)
    showToast('Task duplicated')
  }

  const handleDelete = async () => {
    if (!deleting) return
    setDeleteLoading(true)
    try {
      await deleteTask(deleting.id, user!.id, user!.fullName)
      showToast('Task deleted')
      setDeleting(null)
    } catch {
      showToast('Could not delete task', 'error')
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Tasks</h2>
          <p className="mt-0.5 text-sm text-slate-500">{filtered.length} tasks shown.</p>
        </div>
        <Button
          icon={<Plus className="h-4 w-4" />}
          onClick={() => {
            setEditing(null)
            setModalOpen(true)
          }}
        >
          Create Task
        </Button>
      </div>

      <TaskFiltersBar filters={filters} onChange={setFilters} employees={employees} departments={departments} />

      {loading ? (
        <Card className="p-0">
          <div className="space-y-0 divide-y divide-slate-100">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-4">
                <div className="h-3 w-44 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-28 animate-pulse rounded bg-slate-200" />
                <div className="h-6 w-20 animate-pulse rounded-full bg-slate-200" />
              </div>
            ))}
          </div>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ListChecks className="h-6 w-6" />}
            title="No tasks found"
            description="Try adjusting filters or create a new task."
            action={
              <Button icon={<Plus className="h-4 w-4" />} onClick={() => { setEditing(null); setModalOpen(true) }}>
                Create Task
              </Button>
            }
          />
        </Card>
      ) : (
        <Card className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-3">Task</th>
                  <th className="px-5 py-3">Employee</th>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Due date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Progress</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((t) => (
                  <tr key={t.id} className="transition hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <Link to={`/admin/tasks/${t.id}`} className="font-semibold text-slate-800 hover:text-indigo-600">
                        {t.title}
                      </Link>
                      {t.taskType !== 'one_time' && (
                        <span className="ml-2 rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold uppercase text-violet-700">
                          {t.taskType}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar name={t.assignedToName} size="sm" />
                        <span className="font-medium text-slate-700">{t.assignedToName}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-500">{t.department}</td>
                    <td className="px-5 py-3"><PriorityBadge value={t.priority} /></td>
                    <td className="px-5 py-3 text-slate-600">{formatDate(t.dueDate)}</td>
                    <td className="px-5 py-3"><StatusBadge value={t.status} /></td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <ProgressBar value={t.progress} className="w-16" />
                        <span className="text-xs font-bold text-slate-600">{t.progress}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => { setEditing(t); setModalOpen(true) }}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDuplicate(t)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                          title="Duplicate"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setDeleting(t)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <TaskFormModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null) }}
        employees={employees}
        task={editing}
        submitting={submitting}
        onSubmit={editing ? handleEdit : handleCreate}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete task"
        message={`Are you sure you want to delete "${deleting?.title ?? ''}"?`}
        confirmLabel="Delete"
        danger
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}
