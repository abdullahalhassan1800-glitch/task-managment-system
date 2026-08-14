import type { TaskPriority, TaskStatus, TaskType } from '../types'

export const APP_NAME = 'DailyTask Manager'

export const DEFAULT_DEPARTMENTS = [
  'Sales',
  'Marketing',
  'Development',
  'Customer Support',
  'Operations',
  'Accounts',
  'Other',
]

export const DEFAULT_PRIORITIES = ['low', 'medium', 'high', 'urgent']

export interface PriorityMeta {
  value: TaskPriority
  label: string
  badgeClass: string
  dotClass: string
  hex: string
}

export const PRIORITIES: PriorityMeta[] = [
  { value: 'low', label: 'Low', badgeClass: 'bg-slate-100 text-slate-700', dotClass: 'bg-slate-400', hex: '#94a3b8' },
  { value: 'medium', label: 'Medium', badgeClass: 'bg-sky-100 text-sky-700', dotClass: 'bg-sky-500', hex: '#0ea5e9' },
  { value: 'high', label: 'High', badgeClass: 'bg-amber-100 text-amber-700', dotClass: 'bg-amber-500', hex: '#f59e0b' },
  { value: 'urgent', label: 'Urgent', badgeClass: 'bg-rose-100 text-rose-700', dotClass: 'bg-rose-500', hex: '#f43f5e' },
]

export interface StatusMeta {
  value: TaskStatus
  label: string
  badgeClass: string
  dotClass: string
  hex: string
}

export const STATUSES: StatusMeta[] = [
  { value: 'pending', label: 'Pending', badgeClass: 'bg-amber-100 text-amber-700', dotClass: 'bg-amber-400', hex: '#fbbf24' },
  { value: 'in_progress', label: 'In Progress', badgeClass: 'bg-sky-100 text-sky-700', dotClass: 'bg-sky-500', hex: '#0ea5e9' },
  { value: 'completed', label: 'Completed', badgeClass: 'bg-emerald-100 text-emerald-700', dotClass: 'bg-emerald-500', hex: '#10b981' },
  { value: 'overdue', label: 'Overdue', badgeClass: 'bg-rose-100 text-rose-700', dotClass: 'bg-rose-500', hex: '#f43f5e' },
  { value: 'cancelled', label: 'Cancelled', badgeClass: 'bg-slate-200 text-slate-600', dotClass: 'bg-slate-400', hex: '#94a3b8' },
]

export const TASK_TYPES: Array<{ value: TaskType; label: string }> = [
  { value: 'one_time', label: 'One Time' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
]

export function priorityMeta(value: TaskPriority): PriorityMeta {
  return PRIORITIES.find((p) => p.value === value) ?? PRIORITIES[0]
}

export function statusMeta(value: TaskStatus): StatusMeta {
  return STATUSES.find((s) => s.value === value) ?? STATUSES[0]
}

export const EMPLOYEE_STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
]

export const DESIGNATIONS = [
  'Executive',
  'Senior Executive',
  'Developer',
  'Senior Developer',
  'Manager',
  'Designer',
  'Analyst',
  'Intern',
  'Other',
]

export const TIME_ZONES = ['UTC', 'Asia/Kolkata', 'America/New_York', 'Europe/London', 'Asia/Dubai']
