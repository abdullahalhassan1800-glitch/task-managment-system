import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Trash2, UploadCloud } from 'lucide-react'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Textarea } from '../../components/ui/Textarea'
import { PRIORITIES, TASK_TYPES } from '../../lib/constants'
import { addDays, todayDateOnly, uid } from '../../lib/utils'
import type { CheckItem, Employee, Task, TaskPriority, TaskType } from '../../types'
import { useSettings } from '../../hooks/useSettings'

interface TaskFormModalProps {
  open: boolean
  onClose: () => void
  employees: Employee[]
  task?: Task | null
  onSubmit: (data: TaskFormValues, files: File[]) => Promise<void>
  submitting?: boolean
}

export interface TaskFormValues {
  title: string
  description: string
  assignedTo: string
  assignedToName: string
  department: string
  priority: TaskPriority
  taskType: TaskType
  startDate: string
  dueDate: string
  dueTime: string
  estimatedHours: number
  checklist: CheckItem[]
  notes: string
}

const emptyChecklist = (): CheckItem[] => [{ id: uid(), title: '', done: false }]

export function TaskFormModal({ open, onClose, employees, task, onSubmit, submitting }: TaskFormModalProps) {
  const { settings } = useSettings()
  const defaultDays = settings?.defaultDeadlineDays ?? 1
  const today = todayDateOnly()

  const [values, setValues] = useState<TaskFormValues>({
    title: '',
    description: '',
    assignedTo: '',
    assignedToName: '',
    department: '',
    priority: 'medium',
    taskType: 'one_time',
    startDate: today,
    dueDate: today,
    dueTime: '18:00',
    estimatedHours: 1,
    checklist: emptyChecklist(),
    notes: '',
  })
  const [files, setFiles] = useState<File[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return
    if (task) {
      setValues({
        title: task.title,
        description: task.description || '',
        assignedTo: task.assignedTo,
        assignedToName: task.assignedToName,
        department: task.department || '',
        priority: task.priority,
        taskType: task.taskType,
        startDate: task.startDate || today,
        dueDate: task.dueDate || today,
        dueTime: task.dueTime || '18:00',
        estimatedHours: task.estimatedHours ?? 1,
        checklist: task.checklist?.length ? task.checklist : emptyChecklist(),
        notes: task.notes || '',
      })
    } else {
      setValues({
        title: '',
        description: '',
        assignedTo: '',
        assignedToName: '',
        department: '',
        priority: 'medium',
        taskType: 'one_time',
        startDate: today,
        dueDate: addDays(today, defaultDays),
        dueTime: '18:00',
        estimatedHours: 1,
        checklist: emptyChecklist(),
        notes: '',
      })
    }
    setErrors({})
    setFiles([])
  }, [open, task, today, defaultDays])

  const set = <K extends keyof TaskFormValues>(key: K, value: TaskFormValues[K]) =>
    setValues((v) => ({ ...v, [key]: value }))

  const departments = settings?.departments ?? ['Sales', 'Marketing', 'Development', 'Customer Support', 'Operations', 'Accounts', 'Other']

  const handleEmployeeChange = (id: string) => {
    const emp = employees.find((e) => e.id === id)
    setValues((v) => ({
      ...v,
      assignedTo: id,
      assignedToName: emp?.fullName ?? '',
      department: emp?.department ?? v.department,
    }))
  }

  const handleDueDateChange = (dueDate: string) => {
    set('dueDate', dueDate)
    if (!values.startDate || values.startDate > dueDate) set('startDate', dueDate)
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (!values.title.trim()) e.title = 'Task title is required'
    if (!values.assignedTo) e.assignedTo = 'Select an employee'
    if (!values.department) e.department = 'Department is required'
    if (!values.dueDate) e.dueDate = 'Due date is required'
    if (values.dueDate < values.startDate) e.dueDate = 'Due date cannot be before start date'
    const validChecks = values.checklist.filter((c) => c.title.trim())
    if (values.checklist.length > 0 && validChecks.length === 0) e.checklist = 'Add at least one checklist item or remove them'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    if (!validate()) return
    const checklist = values.checklist.filter((c) => c.title.trim()).map((c) => ({ ...c, title: c.title.trim() }))
    await onSubmit({ ...values, checklist, assignedToName: values.assignedToName }, files)
  }

  const updateCheckItem = (id: string, title: string) =>
    set('checklist', values.checklist.map((c) => (c.id === id ? { ...c, title } : c)))

  return (
    <Modal open={open} onClose={onClose} title={task ? 'Edit Task' : 'Create Task'} size="xl">
      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input
              label="Task title *"
              placeholder="e.g. Update CRM with new leads"
              value={values.title}
              onChange={(e) => set('title', e.target.value)}
              error={errors.title}
            />
          </div>
          <div className="sm:col-span-2">
            <Textarea
              label="Description"
              rows={3}
              placeholder="Describe the task in detail..."
              value={values.description}
              onChange={(e) => set('description', e.target.value)}
            />
          </div>
          <Select
            label="Assign employee *"
            placeholder="Select employee"
            value={values.assignedTo}
            onChange={(e) => handleEmployeeChange(e.target.value)}
            error={errors.assignedTo}
            options={employees.map((e) => ({ value: e.id, label: `${e.fullName} — ${e.designation}` }))}
          />
          <Select
            label="Department *"
            placeholder="Select department"
            value={values.department}
            onChange={(e) => set('department', e.target.value)}
            error={errors.department}
            options={departments.map((d) => ({ value: d, label: d }))}
          />
          <Select
            label="Priority"
            value={values.priority}
            onChange={(e) => set('priority', e.target.value as TaskPriority)}
            options={PRIORITIES.map((p) => ({ value: p.value, label: p.label }))}
          />
          <Select
            label="Task type"
            value={values.taskType}
            onChange={(e) => set('taskType', e.target.value as TaskType)}
            options={TASK_TYPES.map((t) => ({ value: t.value, label: t.label }))}
          />
          <Input
            label="Start date"
            type="date"
            value={values.startDate}
            onChange={(e) => set('startDate', e.target.value)}
          />
          <div>
            <Input
              label="Due date *"
              type="date"
              value={values.dueDate}
              onChange={(e) => handleDueDateChange(e.target.value)}
              error={errors.dueDate}
            />
          </div>
          <Input label="Due time" type="time" value={values.dueTime} onChange={(e) => set('dueTime', e.target.value)} />
          <Input
            label="Estimated time (hours)"
            type="number"
            min={0.5}
            step={0.5}
            value={values.estimatedHours}
            onChange={(e) => set('estimatedHours', Number(e.target.value))}
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-slate-700">Checklist / Subtasks</p>
          <div className="space-y-2">
            {values.checklist.map((item) => (
              <div key={item.id} className="flex items-center gap-2">
                <Input
                  placeholder="Checklist item"
                  value={item.title}
                  onChange={(e) => updateCheckItem(item.id, e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => set('checklist', values.checklist.filter((c) => c.id !== item.id))}
                  className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => set('checklist', [...values.checklist, { id: uid(), title: '', done: false }])}
            className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            <Plus className="h-4 w-4" /> Add checklist item
          </button>
          {errors.checklist && <p className="mt-1 text-xs font-medium text-rose-600">{errors.checklist}</p>}
        </div>

        <div>
          <Textarea label="Notes" rows={2} placeholder="Any additional notes..." value={values.notes} onChange={(e) => set('notes', e.target.value)} />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-slate-700">Attachment</p>
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition hover:border-indigo-400 hover:bg-indigo-50/40">
            <UploadCloud className="h-8 w-8 text-slate-400" />
            <span className="text-sm font-medium text-slate-600">Click to upload files</span>
            <span className="text-xs text-slate-400">Screenshots, images, PDF or documents</span>
            <input
              type="file"
              multiple
              className="hidden"
              onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
            />
          </label>
          {files.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {files.map((f, i) => (
                <span key={i} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                  {f.name}
                </span>
              ))}
            </div>
          )}
        </div>

        {values.taskType !== 'one_time' && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-3.5 text-sm text-indigo-800">
            This is a <span className="font-bold">{values.taskType}</span> recurring task. DailyTask Manager will automatically
            create a new task on every scheduled date.
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {task ? 'Save changes' : 'Create task'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
