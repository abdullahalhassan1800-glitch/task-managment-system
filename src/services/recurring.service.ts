import { insertRow, selectOne } from '../supabase/db'
import { recurringFromRow, taskToRow, type RecurringRow, type TaskRow } from '../supabase/mappers'
import { supabase } from '../supabase/config'
import type { Employee, RecurringTask, Task, TaskType } from '../types'
import { addDays, nowISO, isTaskOverdue, toDateOnly, uid } from '../lib/utils'
import { createNotification } from './notification.service'

function nextOccurrence(type: TaskType, from: string): string {
  if (type === 'daily') return addDays(from, 1)
  if (type === 'weekly') return addDays(from, 7)
  if (type === 'monthly') {
    const d = new Date(`${from}T00:00:00`)
    d.setMonth(d.getMonth() + 1)
    return toDateOnly(d)
  }
  return addDays(from, 1)
}

async function getEmployeeUid(employeeId: string): Promise<string | null> {
  const row = await selectOne<Employee>('employees', [{ column: 'id', value: employeeId }])
  return row?.uid ?? null
}

async function instanceExists(recurringInstanceId: string): Promise<boolean> {
  if (!supabase) return true
  const { data } = await supabase.from('tasks').select('id').eq('recurring_instance_id', recurringInstanceId).limit(1)
  return (data?.length ?? 0) > 0
}

async function createInstance(template: RecurringTask, occurrenceDate: string): Promise<void> {
  if (!supabase) return
  const now = nowISO()
  const id = uid()
  const dueDate = addDays(occurrenceDate, template.dueOffsetDays ?? 0)
  const task: Task = {
    id,
    title: template.title,
    description: template.description,
    assignedTo: template.assignedTo,
    assignedToName: template.assignedToName,
    assignedBy: template.createdBy,
    assignedByName: template.createdByName,
    department: template.department,
    priority: template.priority,
    status: 'pending',
    taskType: template.taskType,
    startDate: occurrenceDate,
    dueDate,
    dueTime: template.dueTime,
    estimatedHours: template.estimatedHours,
    checklist: (template.checklist || []).map((c) => ({ ...c, done: false })),
    notes: template.notes,
    progress: 0,
    createdAt: now,
    updatedAt: now,
    completedAt: null,
    completedBy: null,
    completedByName: null,
    attachmentCount: 0,
    commentCount: 0,
    recurringId: template.id,
    recurringInstanceId: `${template.id}_${occurrenceDate}`,
    deleted: false,
  }
  await insertRow('tasks', taskToRow(task))
  const employeeUid = await getEmployeeUid(template.assignedTo)
  if (employeeUid) {
    await createNotification({
      userId: employeeUid,
      type: 'task_assigned',
      title: 'New recurring task',
      message: `New ${template.taskType} task: "${template.title}"`,
      taskId: id,
    })
  }
}

/**
 * Generates due occurrences of all active recurring tasks.
 * Duplicate-safe: each occurrence is identified by recurring_instance_id = `<templateId>_<date>`.
 */
export async function processRecurringTasks(maxPerRun = 31): Promise<number> {
  if (!supabase) return 0
  const today = toDateOnly(new Date())
  let created = 0
  const { data } = await supabase.from('recurring_tasks').select('*').eq('active', true)
  for (const row of data ?? []) {
    const template = recurringFromRow(row as RecurringRow)
    let last = template.lastGenerated || template.startDate
    let guard = 0
    while (guard < maxPerRun) {
      const next = nextOccurrence(template.taskType, last)
      if (next > today) break
      const instanceId = `${template.id}_${next}`
      if (!(await instanceExists(instanceId))) {
        await createInstance(template, next)
        created++
      }
      last = next
      guard++
    }
    if (last !== (template.lastGenerated || template.startDate)) {
      await supabase.from('recurring_tasks').update({ last_generated: last }).eq('id', template.id)
    }
  }
  return created
}

/**
 * Marks tasks as overdue and notifies the assignee (once per task).
 */
export async function markOverdueTasks(): Promise<number> {
  if (!supabase) return 0
  let marked = 0
  const { data } = await supabase.from('tasks').select('*').in('status', ['pending', 'in_progress'])
  for (const row of data ?? []) {
    const task = taskFromRowLoose(row as TaskRow)
    if (isTaskOverdue(task)) {
      await supabase.from('tasks').update({ status: 'overdue', updated_at: nowISO() }).eq('id', task.id)
      marked++
      if (!task.overdueNotifiedAt) {
        const employeeUid = await getEmployeeUid(task.assignedTo)
        if (employeeUid) {
          await createNotification({
            userId: employeeUid,
            type: 'overdue',
            title: 'Task overdue',
            message: `Task "${task.title}" is now overdue`,
            taskId: task.id,
          })
        }
        await supabase.from('tasks').update({ overdue_notified_at: nowISO() }).eq('id', task.id)
      }
    }
  }
  return marked
}

/**
 * Notifies employees once per day about tasks due today/tomorrow.
 */
export async function notifyUpcomingDeadlines(): Promise<number> {
  if (!supabase) return 0
  const today = toDateOnly(new Date())
  const tomorrow = addDays(today, 1)
  let notified = 0
  const { data } = await supabase.from('tasks').select('*').in('status', ['pending', 'in_progress', 'overdue'])
  for (const row of data ?? []) {
    const task = taskFromRowLoose(row as TaskRow)
    if (!task.dueDate) continue
    const isDueToday = task.dueDate === today
    const isDueTomorrow = task.dueDate === tomorrow
    if (isDueToday || isDueTomorrow) {
      if (task.deadlineNotifiedAt === today) continue
      const employeeUid = await getEmployeeUid(task.assignedTo)
      if (employeeUid) {
        await createNotification({
          userId: employeeUid,
          type: 'deadline',
          title: isDueToday ? 'Task due today' : 'Deadline approaching',
          message: `"${task.title}" is due ${isDueToday ? 'today' : 'tomorrow'} (${task.dueTime || 'end of day'})`,
          taskId: task.id,
        })
        notified++
      }
      await supabase.from('tasks').update({ deadline_notified_at: today }).eq('id', task.id)
    }
  }
  return notified
}

function taskFromRowLoose(r: TaskRow): Task {
  return {
    id: r.id,
    title: r.title,
    description: r.description ?? '',
    assignedTo: r.assigned_to,
    assignedToName: r.assigned_to_name,
    assignedBy: r.assigned_by,
    assignedByName: r.assigned_by_name,
    department: r.department,
    priority: r.priority as Task['priority'],
    status: r.status as Task['status'],
    taskType: r.task_type as Task['taskType'],
    startDate: r.start_date ?? undefined,
    dueDate: r.due_date ?? undefined,
    dueTime: r.due_time ?? undefined,
    estimatedHours: r.estimated_hours ?? undefined,
    notes: r.notes ?? undefined,
    progress: r.progress,
    checklist: (r.checklist as Task['checklist']) ?? [],
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    completedAt: r.completed_at,
    completedBy: r.completed_by,
    completedByName: r.completed_by_name,
    attachmentCount: r.attachment_count,
    commentCount: r.comment_count,
    recurringId: r.recurring_id ?? undefined,
    recurringInstanceId: r.recurring_instance_id ?? undefined,
    deadlineNotifiedAt: r.deadline_notified_at ?? undefined,
    overdueNotifiedAt: r.overdue_notified_at ?? undefined,
    deleted: r.deleted,
  }
}
