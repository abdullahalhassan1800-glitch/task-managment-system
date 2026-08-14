import { insertRow, selectOne, subscribeRows, updateRows } from '../supabase/db'
import { recurringToRow, taskFromRow, taskToRow, type TaskRow } from '../supabase/mappers'
import { supabase } from '../supabase/config'
import type { CheckItem, RecurringTask, Task, TaskHistoryEntry, TaskPriority, TaskStatus, TaskType } from '../types'
import { nowISO, uid } from '../lib/utils'
import { createNotification } from './notification.service'
import { logActivity } from './activity.service'

export function subscribeTasks(onData: (tasks: Task[]) => void): (() => void) | null {
  if (!supabase) return null
  return subscribeRows<TaskRow>('tasks', (rows) => onData(rows.map(taskFromRow)), { orderBy: 'created_at', ascending: false })
}

export function subscribeTasksForEmployee(employeeId: string, onData: (tasks: Task[]) => void): (() => void) | null {
  if (!supabase) return null
  return subscribeRows<TaskRow>('tasks', (rows) => onData(rows.map(taskFromRow)), {
    orderBy: 'created_at',
    ascending: false,
    where: [{ column: 'assigned_to', value: employeeId }],
  })
}

export function subscribeTask(id: string, onData: (task: Task | null) => void): (() => void) | null {
  if (!supabase) return null
  return subscribeRows<TaskRow>(
    'tasks',
    (rows) => onData(rows.length ? taskFromRow(rows[0]) : null),
    { where: [{ column: 'id', value: id }] },
  )
}

export async function getTask(id: string): Promise<Task | null> {
  const row = await selectOne<TaskRow>('tasks', [{ column: 'id', value: id }])
  return row ? taskFromRow(row) : null
}

async function addHistoryEntry(taskId: string, action: string, description: string, by: string, byName: string): Promise<void> {
  await insertRow('task_history', {
    id: uid(),
    task_id: taskId,
    action,
    description,
    actor_id: by,
    actor_name: byName,
    at: nowISO(),
  })
}

export interface CreateTaskInput {
  title: string
  description: string
  assignedTo: string
  assignedToName: string
  assignedToUid?: string
  assignedBy: string
  assignedByName: string
  department: string
  priority: TaskPriority
  status: TaskStatus
  taskType: TaskType
  startDate?: string
  dueDate?: string
  dueTime?: string
  estimatedHours?: number
  checklist: CheckItem[]
  notes?: string
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const now = nowISO()
  const id = uid()
  let recurringId: string | undefined
  let recurringInstanceId: string | undefined

  if (input.taskType !== 'one_time') {
    recurringId = uid()
    const start = input.startDate || now.slice(0, 10)
    recurringInstanceId = `${recurringId}_${start}`
    const offset =
      input.startDate && input.dueDate
        ? Math.round((new Date(`${input.dueDate}T00:00:00`).getTime() - new Date(`${input.startDate}T00:00:00`).getTime()) / 86400000)
        : 0
    const template: RecurringTask = {
      id: recurringId,
      title: input.title,
      description: input.description,
      assignedTo: input.assignedTo,
      assignedToName: input.assignedToName,
      department: input.department,
      priority: input.priority,
      taskType: input.taskType,
      startDate: start,
      dueTime: input.dueTime,
      estimatedHours: input.estimatedHours,
      checklist: input.checklist,
      notes: input.notes,
      active: true,
      lastGenerated: start,
      dueOffsetDays: offset,
      createdBy: input.assignedBy,
      createdByName: input.assignedByName,
      createdAt: now,
    }
    await insertRow('recurring_tasks', recurringToRow(template))
  }

  const task: Task = {
    id,
    title: input.title.trim(),
    description: input.description,
    assignedTo: input.assignedTo,
    assignedToName: input.assignedToName,
    assignedBy: input.assignedBy,
    assignedByName: input.assignedByName,
    department: input.department,
    priority: input.priority,
    status: input.status,
    taskType: input.taskType,
    startDate: input.startDate,
    dueDate: input.dueDate,
    dueTime: input.dueTime,
    estimatedHours: input.estimatedHours,
    checklist: input.checklist,
    notes: input.notes,
    progress: input.status === 'completed' ? 100 : 0,
    createdAt: now,
    updatedAt: now,
    completedAt: input.status === 'completed' ? now : null,
    completedBy: input.status === 'completed' ? input.assignedBy : null,
    completedByName: input.status === 'completed' ? input.assignedByName : null,
    attachmentCount: 0,
    commentCount: 0,
    recurringId,
    recurringInstanceId,
    deleted: false,
  }
  await insertRow('tasks', taskToRow(task))
  await addHistoryEntry(id, 'created', `Task "${task.title}" created and assigned to ${task.assignedToName}`, input.assignedBy, input.assignedByName)
  await logActivity({
    action: 'task_created',
    description: `Created task "${task.title}" for ${task.assignedToName}`,
    userId: input.assignedBy,
    userName: input.assignedByName,
    taskId: id,
    employeeId: input.assignedTo,
  })
  if (input.assignedToUid) {
    await createNotification({
      userId: input.assignedToUid,
      type: 'task_assigned',
      title: 'New task assigned',
      message: `You have a new task: "${task.title}"`,
      taskId: id,
    })
  }
  return task
}

export async function updateTask(id: string, patch: Partial<Task>, by?: string, byName?: string): Promise<void> {
  await updateRows('tasks', { ...taskToRow(patch), updated_at: nowISO() }, [{ column: 'id', value: id }])
  if (by && byName) {
    await addHistoryEntry(id, 'updated', 'Task details updated', by, byName)
  }
}

export async function deleteTask(id: string, by: string, byName: string): Promise<void> {
  await updateRows('tasks', { deleted: true, status: 'cancelled', updated_at: nowISO() }, [{ column: 'id', value: id }])
  await addHistoryEntry(id, 'deleted', 'Task deleted', by, byName)
}

export async function duplicateTask(id: string, by: string, byName: string): Promise<void> {
  const orig = await getTask(id)
  if (!orig) return
  const now = nowISO()
  const newId = uid()
  const copy: Task = {
    ...orig,
    id: newId,
    title: `${orig.title} (Copy)`,
    status: 'pending',
    progress: 0,
    checklist: (orig.checklist || []).map((c) => ({ ...c, done: false })),
    completedAt: null,
    completedBy: null,
    completedByName: null,
    recurringId: undefined,
    recurringInstanceId: undefined,
    createdAt: now,
    updatedAt: now,
  }
  await insertRow('tasks', taskToRow(copy))
  await addHistoryEntry(newId, 'duplicated', `Duplicated from task "${orig.title}"`, by, byName)
  await addHistoryEntry(id, 'duplicated', 'Task duplicated', by, byName)
  await logActivity({ action: 'task_duplicated', description: `Duplicated task "${orig.title}"`, userId: by, userName: byName, taskId: newId })
}

export interface ReassignInput {
  id: string
  employeeId: string
  employeeName: string
  employeeUid?: string
  department: string
  by: string
  byName: string
}

export async function reassignTask(input: ReassignInput): Promise<void> {
  const prev = await getTask(input.id)
  await updateRows(
    'tasks',
    { assigned_to: input.employeeId, assigned_to_name: input.employeeName, department: input.department, updated_at: nowISO() },
    [{ column: 'id', value: input.id }],
  )
  await addHistoryEntry(input.id, 'reassigned', `Reassigned to ${input.employeeName}`, input.by, input.byName)
  await logActivity({
    action: 'task_reassigned',
    description: `Reassigned task to ${input.employeeName}`,
    userId: input.by,
    userName: input.byName,
    taskId: input.id,
    employeeId: input.employeeId,
  })
  if (input.employeeUid) {
    await createNotification({
      userId: input.employeeUid,
      type: 'task_reassigned',
      title: 'Task reassigned to you',
      message: `"${prev?.title ?? 'Task'}" has been assigned to you`,
      taskId: input.id,
    })
  }
}

export async function changePriority(id: string, priority: TaskPriority, by: string, byName: string): Promise<void> {
  await updateRows('tasks', { priority, updated_at: nowISO() }, [{ column: 'id', value: id }])
  await addHistoryEntry(id, 'priority_changed', `Priority changed to ${priority}`, by, byName)
}

export async function changeDeadline(id: string, dueDate: string, dueTime: string, by: string, byName: string): Promise<void> {
  await updateRows('tasks', { due_date: dueDate, due_time: dueTime, updated_at: nowISO() }, [{ column: 'id', value: id }])
  await addHistoryEntry(id, 'deadline_changed', `Deadline changed to ${dueDate}${dueTime ? ' at ' + dueTime : ''}`, by, byName)
}

export async function setTaskStatus(id: string, status: TaskStatus, by: string, byName: string): Promise<void> {
  const now = nowISO()
  const patch: Partial<Task> = { status, updatedAt: now }
  if (status === 'completed') {
    patch.progress = 100
    patch.completedAt = now
    patch.completedBy = by
    patch.completedByName = byName
  } else if (status === 'pending' || status === 'cancelled') {
    patch.completedAt = null
    patch.completedBy = null
    patch.completedByName = null
  }
  await updateRows('tasks', taskToRow(patch), [{ column: 'id', value: id }])
  await addHistoryEntry(id, 'status_changed', `Status changed to ${status.replace('_', ' ')}`, by, byName)
  await logActivity({
    action: 'task_status',
    description: `Task status changed to ${status.replace('_', ' ')}`,
    userId: by,
    userName: byName,
    taskId: id,
  })
}

export async function setProgress(id: string, progress: number, by: string, byName: string): Promise<void> {
  const p = Math.max(0, Math.min(100, Math.round(progress)))
  await updateRows('tasks', { progress: p, updated_at: nowISO() }, [{ column: 'id', value: id }])
  await addHistoryEntry(id, 'progress_changed', `Progress updated to ${p}%`, by, byName)
}

export async function toggleCheckItem(id: string, checkId: string, done: boolean, by: string, byName: string): Promise<void> {
  const task = await getTask(id)
  if (!task) return
  const checklist = (task.checklist || []).map((c) => (c.id === checkId ? { ...c, done } : c))
  const doneCount = checklist.filter((c) => c.done).length
  const progress = checklist.length > 0 ? Math.round((doneCount / checklist.length) * 100) : task.progress
  await updateRows('tasks', { checklist, progress, updated_at: nowISO() }, [{ column: 'id', value: id }])
  const itemTitle = checklist.find((c) => c.id === checkId)?.title ?? ''
  await addHistoryEntry(id, 'checklist', `Checklist item "${itemTitle}" marked ${done ? 'done' : 'pending'}`, by, byName)
  if (progress === 100) {
    await setTaskStatus(id, 'completed', by, byName)
  }
}

export function subscribeTaskHistory(taskId: string, onData: (history: TaskHistoryEntry[]) => void): (() => void) | null {
  if (!supabase) return null
  return subscribeRows<{ id: string; task_id: string; action: string; description: string; actor_id: string; actor_name: string; at: string }>(
    'task_history',
    (rows) => onData(rows.map((r) => ({ id: r.id, taskId: r.task_id, action: r.action, description: r.description, by: r.actor_id, byName: r.actor_name, at: r.at }))),
    { orderBy: 'at', ascending: false, where: [{ column: 'task_id', value: taskId }] },
  )
}

export async function updateRecurringTemplate(id: string, patch: Partial<RecurringTask>): Promise<void> {
  await updateRows('recurring_tasks', recurringToRow(patch), [{ column: 'id', value: id }])
}
