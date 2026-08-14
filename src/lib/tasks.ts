import type { Task, TaskFilters } from '../types'
import { priorityRank, isTaskOverdue } from './utils'

export function filterAndSortTasks(tasks: Task[], filters: TaskFilters): Task[] {
  let result = tasks.filter((t) => !t.deleted)

  if (filters.search.trim()) {
    const q = filters.search.trim().toLowerCase()
    result = result.filter((t) => t.title.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q))
  }
  if (filters.employee) result = result.filter((t) => t.assignedTo === filters.employee)
  if (filters.department) result = result.filter((t) => t.department === filters.department)
  if (filters.status) result = result.filter((t) => t.status === filters.status)
  if (filters.priority) result = result.filter((t) => t.priority === filters.priority)
  if (filters.taskType) result = result.filter((t) => t.taskType === filters.taskType)
  if (filters.from) result = result.filter((t) => (t.dueDate || '') >= filters.from)
  if (filters.to) result = result.filter((t) => (t.dueDate || '') <= filters.to)

  switch (filters.sort) {
    case 'oldest':
      result.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      break
    case 'deadline':
      result.sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'))
      break
    case 'priority':
      result.sort((a, b) => priorityRank(b.priority) - priorityRank(a.priority))
      break
    default:
      result.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }
  return result
}

export function todayTasks(tasks: Task[]): Task[] {
  const today = new Date().toISOString().slice(0, 10)
  return tasks
    .filter((t) => !t.deleted && (t.dueDate === today || t.startDate === today))
    .sort((a, b) => (a.dueTime || '23:59').localeCompare(b.dueTime || '23:59'))
}

export { isTaskOverdue }
