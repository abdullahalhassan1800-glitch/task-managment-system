export type Role = 'admin' | 'employee'

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'overdue' | 'cancelled'
export type TaskType = 'one_time' | 'daily' | 'weekly' | 'monthly'
export type EmployeeStatus = 'active' | 'inactive'

export interface AppUser {
  id: string
  role: Role
  fullName: string
  email: string
  phone?: string
  profilePhoto?: string
  department?: string
  designation?: string
  employeeId?: string
  createdAt: string
}

export interface Employee {
  id: string
  uid?: string
  fullName: string
  email: string
  phone: string
  department: string
  designation: string
  profilePhoto?: string
  status: EmployeeStatus
  joiningDate?: string
  createdAt: string
  updatedAt: string
}

export interface CheckItem {
  id: string
  title: string
  done: boolean
}

export interface TaskAttachment {
  id: string
  taskId: string
  name: string
  url: string
  type: string
  size: number
  uploadedBy: string
  uploadedByName: string
  uploadedAt: string
}

export interface TaskComment {
  id: string
  taskId: string
  userId: string
  userName: string
  userPhoto?: string
  text: string
  createdAt: string
}

export interface TaskHistoryEntry {
  id: string
  action: string
  description: string
  by: string
  byName: string
  at: string
}

export interface Task {
  id: string
  title: string
  description: string
  assignedTo: string
  assignedToName: string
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
  progress: number
  createdAt: string
  updatedAt: string
  completedAt?: string | null
  completedBy?: string | null
  completedByName?: string | null
  attachmentCount: number
  commentCount: number
  recurringId?: string
  recurringInstanceId?: string
  deadlineNotifiedAt?: string
  overdueNotifiedAt?: string
  deleted?: boolean
}

export interface RecurringTask {
  id: string
  title: string
  description: string
  assignedTo: string
  assignedToName: string
  department: string
  priority: TaskPriority
  taskType: TaskType
  startDate: string
  dueTime?: string
  estimatedHours?: number
  checklist: CheckItem[]
  notes?: string
  active: boolean
  lastGenerated?: string
  dueOffsetDays?: number
  createdBy: string
  createdByName: string
  createdAt: string
}

export interface AppNotification {
  id: string
  userId: string
  type: string
  title: string
  message: string
  taskId?: string
  read: boolean
  createdAt: string
}

export interface ActivityLog {
  id: string
  action: string
  description: string
  userId: string
  userName: string
  taskId?: string
  employeeId?: string
  createdAt: string
}

export interface Department {
  id: string
  name: string
  createdAt: string
}

export interface AppSettings {
  companyName: string
  companyLogo?: string
  adminName: string
  adminEmail: string
  adminPhone?: string
  departments: string[]
  priorities: string[]
  notificationsEnabled: boolean
  workStart: string
  workEnd: string
  defaultDeadlineDays: number
  updatedAt: string
}

export type SortKey = 'newest' | 'oldest' | 'deadline' | 'priority'

export interface TaskFilters {
  search: string
  employee: string
  department: string
  status: string
  priority: string
  taskType: string
  from: string
  to: string
  sort: SortKey
}
