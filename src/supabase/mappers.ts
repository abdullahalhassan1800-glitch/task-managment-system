import type { ActivityLog, AppNotification, AppUser, Employee, RecurringTask, Task, TaskAttachment, TaskComment, TaskHistoryEntry } from '../types'

// ---------- users ----------
export interface UserRow {
  id: string
  role: 'admin' | 'employee'
  full_name: string
  email: string
  phone: string | null
  profile_photo: string | null
  department: string | null
  designation: string | null
  employee_id: string | null
  created_at: string
}

export function userFromRow(r: UserRow): AppUser {
  return {
    id: r.id,
    role: r.role,
    fullName: r.full_name,
    email: r.email,
    phone: r.phone ?? undefined,
    profilePhoto: r.profile_photo ?? undefined,
    department: r.department ?? undefined,
    designation: r.designation ?? undefined,
    employeeId: r.employee_id ?? undefined,
    createdAt: r.created_at,
  }
}

export function userToRow(u: Partial<AppUser>): Record<string, unknown> {
  const r: Record<string, unknown> = {}
  if (u.fullName !== undefined) r.full_name = u.fullName
  if (u.role !== undefined) r.role = u.role
  if (u.email !== undefined) r.email = u.email
  if (u.phone !== undefined) r.phone = u.phone
  if (u.profilePhoto !== undefined) r.profile_photo = u.profilePhoto
  if (u.department !== undefined) r.department = u.department
  if (u.designation !== undefined) r.designation = u.designation
  if (u.employeeId !== undefined) r.employee_id = u.employeeId
  return r
}

// ---------- employees ----------
export interface EmployeeRow {
  id: string
  uid: string | null
  full_name: string
  email: string
  phone: string
  department: string
  designation: string
  profile_photo: string | null
  status: 'active' | 'inactive'
  joining_date: string | null
  created_at: string
  updated_at: string
}

export function employeeFromRow(r: EmployeeRow): Employee {
  return {
    id: r.id,
    uid: r.uid ?? undefined,
    fullName: r.full_name,
    email: r.email,
    phone: r.phone,
    department: r.department,
    designation: r.designation,
    profilePhoto: r.profile_photo ?? undefined,
    status: r.status,
    joiningDate: r.joining_date ?? undefined,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }
}

export function employeeToRow(e: Partial<Employee>): Record<string, unknown> {
  const r: Record<string, unknown> = {}
  if (e.id !== undefined) r.id = e.id
  if (e.uid !== undefined) r.uid = e.uid
  if (e.fullName !== undefined) r.full_name = e.fullName
  if (e.email !== undefined) r.email = e.email
  if (e.phone !== undefined) r.phone = e.phone
  if (e.department !== undefined) r.department = e.department
  if (e.designation !== undefined) r.designation = e.designation
  if (e.profilePhoto !== undefined) r.profile_photo = e.profilePhoto
  if (e.status !== undefined) r.status = e.status
  if (e.joiningDate !== undefined) r.joining_date = e.joiningDate
  if (e.createdAt !== undefined) r.created_at = e.createdAt
  if (e.updatedAt !== undefined) r.updated_at = e.updatedAt
  return r
}

// ---------- tasks ----------
export interface TaskRow {
  id: string
  title: string
  description: string | null
  assigned_to: string
  assigned_to_name: string
  assigned_by: string
  assigned_by_name: string
  department: string
  priority: string
  status: string
  task_type: string
  start_date: string | null
  due_date: string | null
  due_time: string | null
  estimated_hours: number | null
  notes: string | null
  progress: number
  checklist: unknown
  created_at: string
  updated_at: string
  completed_at: string | null
  completed_by: string | null
  completed_by_name: string | null
  attachment_count: number
  comment_count: number
  recurring_id: string | null
  recurring_instance_id: string | null
  deadline_notified_at: string | null
  overdue_notified_at: string | null
  deleted: boolean
}

export function taskFromRow(r: TaskRow): Task {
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

export function taskToRow(t: Partial<Task>): Record<string, unknown> {
  const r: Record<string, unknown> = {}
  if (t.id !== undefined) r.id = t.id
  if (t.title !== undefined) r.title = t.title
  if (t.description !== undefined) r.description = t.description
  if (t.assignedTo !== undefined) r.assigned_to = t.assignedTo
  if (t.assignedToName !== undefined) r.assigned_to_name = t.assignedToName
  if (t.assignedBy !== undefined) r.assigned_by = t.assignedBy
  if (t.assignedByName !== undefined) r.assigned_by_name = t.assignedByName
  if (t.department !== undefined) r.department = t.department
  if (t.priority !== undefined) r.priority = t.priority
  if (t.status !== undefined) r.status = t.status
  if (t.taskType !== undefined) r.task_type = t.taskType
  if (t.startDate !== undefined) r.start_date = t.startDate
  if (t.dueDate !== undefined) r.due_date = t.dueDate
  if (t.dueTime !== undefined) r.due_time = t.dueTime
  if (t.estimatedHours !== undefined) r.estimated_hours = t.estimatedHours
  if (t.notes !== undefined) r.notes = t.notes
  if (t.progress !== undefined) r.progress = t.progress
  if (t.checklist !== undefined) r.checklist = t.checklist
  if (t.completedAt !== undefined) r.completed_at = t.completedAt
  if (t.completedBy !== undefined) r.completed_by = t.completedBy
  if (t.completedByName !== undefined) r.completed_by_name = t.completedByName
  if (t.attachmentCount !== undefined) r.attachment_count = t.attachmentCount
  if (t.commentCount !== undefined) r.comment_count = t.commentCount
  if (t.recurringId !== undefined) r.recurring_id = t.recurringId
  if (t.recurringInstanceId !== undefined) r.recurring_instance_id = t.recurringInstanceId
  if (t.deadlineNotifiedAt !== undefined) r.deadline_notified_at = t.deadlineNotifiedAt
  if (t.overdueNotifiedAt !== undefined) r.overdue_notified_at = t.overdueNotifiedAt
  if (t.deleted !== undefined) r.deleted = t.deleted
  return r
}

// ---------- comments ----------
export interface CommentRow {
  id: string
  task_id: string
  user_id: string
  user_name: string
  user_photo: string | null
  text: string
  created_at: string
}

export function commentFromRow(r: CommentRow): TaskComment {
  return { id: r.id, taskId: r.task_id, userId: r.user_id, userName: r.user_name, userPhoto: r.user_photo ?? undefined, text: r.text, createdAt: r.created_at }
}

// ---------- attachments ----------
export interface AttachmentRow {
  id: string
  task_id: string
  name: string
  url: string
  type: string
  size: number
  uploaded_by: string
  uploaded_by_name: string
  uploaded_at: string
}

export function attachmentFromRow(r: AttachmentRow): TaskAttachment {
  return { id: r.id, taskId: r.task_id, name: r.name, url: r.url, type: r.type, size: r.size, uploadedBy: r.uploaded_by, uploadedByName: r.uploaded_by_name, uploadedAt: r.uploaded_at }
}

// ---------- history ----------
export interface HistoryRow {
  id: string
  task_id: string
  action: string
  description: string
  actor_id: string
  actor_name: string
  at: string
}

export function historyFromRow(r: HistoryRow): TaskHistoryEntry {
  return { id: r.id, action: r.action, description: r.description, by: r.actor_id, byName: r.actor_name, at: r.at }
}

// ---------- notifications ----------
export interface NotificationRow {
  id: string
  user_id: string
  type: string
  title: string
  message: string
  task_id: string | null
  read: boolean
  created_at: string
}

export function notificationFromRow(r: NotificationRow): AppNotification {
  return { id: r.id, userId: r.user_id, type: r.type, title: r.title, message: r.message, taskId: r.task_id ?? undefined, read: r.read, createdAt: r.created_at }
}

// ---------- recurring tasks ----------
export interface RecurringRow {
  id: string
  title: string
  description: string | null
  assigned_to: string
  assigned_to_name: string
  department: string
  priority: string
  task_type: string
  start_date: string
  due_time: string | null
  estimated_hours: number | null
  notes: string | null
  checklist: unknown
  active: boolean
  last_generated: string | null
  due_offset_days: number | null
  created_by: string
  created_by_name: string
  created_at: string
}

export function recurringFromRow(r: RecurringRow): RecurringTask {
  return {
    id: r.id,
    title: r.title,
    description: r.description ?? '',
    assignedTo: r.assigned_to,
    assignedToName: r.assigned_to_name,
    department: r.department,
    priority: r.priority as RecurringTask['priority'],
    taskType: r.task_type as RecurringTask['taskType'],
    startDate: r.start_date,
    dueTime: r.due_time ?? undefined,
    estimatedHours: r.estimated_hours ?? undefined,
    notes: r.notes ?? undefined,
    checklist: (r.checklist as RecurringTask['checklist']) ?? [],
    active: r.active,
    lastGenerated: r.last_generated ?? undefined,
    dueOffsetDays: r.due_offset_days ?? undefined,
    createdBy: r.created_by,
    createdByName: r.created_by_name,
    createdAt: r.created_at,
  }
}

export function recurringToRow(r: Partial<RecurringTask>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  if (r.id !== undefined) out.id = r.id
  if (r.title !== undefined) out.title = r.title
  if (r.description !== undefined) out.description = r.description
  if (r.assignedTo !== undefined) out.assigned_to = r.assignedTo
  if (r.assignedToName !== undefined) out.assigned_to_name = r.assignedToName
  if (r.department !== undefined) out.department = r.department
  if (r.priority !== undefined) out.priority = r.priority
  if (r.taskType !== undefined) out.task_type = r.taskType
  if (r.startDate !== undefined) out.start_date = r.startDate
  if (r.dueTime !== undefined) out.due_time = r.dueTime
  if (r.estimatedHours !== undefined) out.estimated_hours = r.estimatedHours
  if (r.notes !== undefined) out.notes = r.notes
  if (r.checklist !== undefined) out.checklist = r.checklist
  if (r.active !== undefined) out.active = r.active
  if (r.lastGenerated !== undefined) out.last_generated = r.lastGenerated
  if (r.dueOffsetDays !== undefined) out.due_offset_days = r.dueOffsetDays
  if (r.createdBy !== undefined) out.created_by = r.createdBy
  if (r.createdByName !== undefined) out.created_by_name = r.createdByName
  return out
}

// ---------- activity logs ----------
export interface ActivityRow {
  id: string
  action: string
  description: string
  user_id: string
  user_name: string
  task_id: string | null
  employee_id: string | null
  created_at: string
}

export function activityFromRow(r: ActivityRow): ActivityLog {
  return { id: r.id, action: r.action, description: r.description, userId: r.user_id, userName: r.user_name, taskId: r.task_id ?? undefined, employeeId: r.employee_id ?? undefined, createdAt: r.created_at }
}
