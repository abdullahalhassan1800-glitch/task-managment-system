import type { Employee, Task } from '../types'
import { addDays, todayDateOnly } from './utils'

export interface TaskStats {
  total: number
  today: number
  completed: number
  pending: number
  inProgress: number
  overdue: number
  cancelled: number
  completionRate: number
}

export function computeTaskStats(tasks: Task[]): TaskStats {
  const today = todayDateOnly()
  const visible = tasks.filter((t) => !t.deleted)
  const stats: TaskStats = {
    total: visible.length,
    today: visible.filter((t) => t.dueDate === today || t.startDate === today).length,
    completed: visible.filter((t) => t.status === 'completed').length,
    pending: visible.filter((t) => t.status === 'pending').length,
    inProgress: visible.filter((t) => t.status === 'in_progress').length,
    overdue: visible.filter((t) => t.status === 'overdue').length,
    cancelled: visible.filter((t) => t.status === 'cancelled').length,
    completionRate: 0,
  }
  stats.completionRate = visible.length === 0 ? 0 : Math.round((stats.completed / visible.length) * 100)
  return stats
}

export function activeEmployees(employees: Employee[]): Employee[] {
  return employees.filter((e) => e.status === 'active')
}

export interface DailyPoint {
  date: string
  label: string
  created: number
  completed: number
}

export function dailyCompletion(tasks: Task[], days = 14): DailyPoint[] {
  const today = todayDateOnly()
  const visible = tasks.filter((t) => !t.deleted)
  const points: DailyPoint[] = []
  for (let i = days - 1; i >= 0; i--) {
    const date = addDays(today, -i)
    const created = visible.filter((t) => (t.createdAt || '').slice(0, 10) === date).length
    const completed = visible.filter((t) => (t.completedAt || '').slice(0, 10) === date).length
    const label = new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
    points.push({ date, label, created, completed })
  }
  return points
}

export interface StatusSlice {
  name: string
  value: number
}

export function statusDistribution(tasks: Task[]): StatusSlice[] {
  const visible = tasks.filter((t) => !t.deleted)
  const map = new Map<string, number>()
  for (const t of visible) map.set(t.status, (map.get(t.status) ?? 0) + 1)
  const label: Record<string, string> = {
    pending: 'Pending',
    in_progress: 'In Progress',
    completed: 'Completed',
    overdue: 'Overdue',
    cancelled: 'Cancelled',
  }
  return Array.from(map.entries()).map(([k, v]) => ({ name: label[k] ?? k, value: v }))
}

export interface EmployeePerf {
  employeeId: string
  name: string
  department: string
  total: number
  completed: number
  pending: number
  inProgress: number
  overdue: number
  cancelled: number
  completionRate: number
  avgCompletionHours: number | null
}

export function employeePerformance(employees: Employee[], tasks: Task[]): EmployeePerf[] {
  const visible = tasks.filter((t) => !t.deleted)
  const result: EmployeePerf[] = []
  for (const emp of activeEmployees(employees)) {
    const mine = visible.filter((t) => t.assignedTo === emp.id)
    const completed = mine.filter((t) => t.status === 'completed')
    const completedAtList = completed
      .map((t) => (t.completedAt ? (new Date(t.completedAt).getTime() - new Date(t.createdAt).getTime()) / 3600000 : null))
      .filter((v): v is number => v !== null && v >= 0)
    const avgHours = completedAtList.length ? Math.round(completedAtList.reduce((a, b) => a + b, 0) / completedAtList.length * 10) / 10 : null
    result.push({
      employeeId: emp.id,
      name: emp.fullName,
      department: emp.department,
      total: mine.length,
      completed: completed.length,
      pending: mine.filter((t) => t.status === 'pending').length,
      inProgress: mine.filter((t) => t.status === 'in_progress').length,
      overdue: mine.filter((t) => t.status === 'overdue').length,
      cancelled: mine.filter((t) => t.status === 'cancelled').length,
      completionRate: mine.length === 0 ? 0 : Math.round((completed.length / mine.length) * 100),
      avgCompletionHours: avgHours,
    })
  }
  return result
}

export function perfRanking(employees: Employee[], tasks: Task[]): EmployeePerf[] {
  return employeePerformance(employees, tasks).sort((a, b) => b.completionRate - a.completionRate)
}

export interface PerfRankEntry {
  employeeId: string
  employeeName: string
  score: number
  completed: number
  total: number
}

export function computePerfRanking(tasks: Task[], employees: Employee[]): PerfRankEntry[] {
  const visible = tasks.filter((t) => !t.deleted)
  return activeEmployees(employees)
    .map((emp) => {
      const mine = visible.filter((t) => t.assignedTo === emp.id)
      const completed = mine.filter((t) => t.status === 'completed').length
      const total = mine.length
      return {
        employeeId: emp.id,
        employeeName: emp.fullName,
        score: total === 0 ? 0 : Math.round((completed / total) * 100),
        completed,
        total,
      }
    })
    .sort((a, b) => b.score - a.score)
}

export interface PerfBreakdown {
  completedRate: number
  onTimeRate: number
  inProgress: number
  overdue: number
  highPriorityRate: number
}

export function getPerfBreakdown(tasks: Task[]): PerfBreakdown {
  const visible = tasks.filter((t) => !t.deleted)
  const completed = visible.filter((t) => t.status === 'completed')
  const onTime = completed.filter((t) => t.completedAt && t.dueDate && t.completedAt.slice(0, 10) <= t.dueDate).length
  const high = visible.filter((t) => t.priority === 'high' || t.priority === 'urgent')
  const highDone = high.filter((t) => t.status === 'completed').length
  return {
    completedRate: visible.length === 0 ? 0 : Math.round((completed.length / visible.length) * 100),
    onTimeRate: completed.length === 0 ? 0 : Math.round((onTime / completed.length) * 100),
    inProgress: visible.filter((t) => t.status === 'in_progress').length,
    overdue: visible.filter((t) => t.status === 'overdue').length,
    highPriorityRate: high.length === 0 ? 0 : Math.round((highDone / high.length) * 100),
  }
}

export interface WeekPoint {
  label: string
  completed: number
  pending: number
}

export function weeklyCompletion(tasks: Task[], weeks = 8): WeekPoint[] {
  const visible = tasks.filter((t) => !t.deleted)
  const now = new Date()
  const points: WeekPoint[] = []
  for (let i = weeks - 1; i >= 0; i--) {
    const start = new Date(now)
    start.setDate(start.getDate() - i * 7)
    start.setHours(0, 0, 0, 0)
    const end = new Date(start)
    end.setDate(end.getDate() + 7)
    const completed = visible.filter((t) => {
      if (!t.completedAt) return false
      const c = new Date(t.completedAt)
      return c >= start && c < end
    }).length
    const pending = visible.filter((t) => {
      if (t.status === 'completed' || t.status === 'cancelled') return false
      if (!t.createdAt) return false
      const c = new Date(t.createdAt)
      return c >= start && c < end
    }).length
    points.push({
      label: `W${start.getMonth() + 1}/${start.getDate()}`,
      completed,
      pending,
    })
  }
  return points
}

export interface MonthPoint {
  label: string
  completed: number
  pending: number
}

export function monthlyCompletion(tasks: Task[], months = 6): MonthPoint[] {
  const visible = tasks.filter((t) => !t.deleted)
  const now = new Date()
  const points: MonthPoint[] = []
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const completed = visible.filter((t) => (t.completedAt || '').slice(0, 7) === monthKey).length
    const pending = visible.filter((t) => {
      if (t.status === 'completed' || t.status === 'cancelled') return false
      return (t.createdAt || '').slice(0, 7) === monthKey
    }).length
    points.push({ label: d.toLocaleDateString('en-US', { month: 'short' }), completed, pending })
  }
  return points
}

export function taskByName(tasks: Task[], id: string): Task | undefined {
  return tasks.find((t) => t.id === id)
}
