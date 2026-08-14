import { Bell, CalendarDays, FileText, LayoutDashboard, ListChecks, Settings, TrendingUp, User, Users } from 'lucide-react'
import type { Role } from '../types'

export interface NavItem {
  label: string
  to: string
  icon: typeof LayoutDashboard
}

export const ADMIN_NAV: NavItem[] = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Employees', to: '/admin/employees', icon: Users },
  { label: 'Tasks', to: '/admin/tasks', icon: ListChecks },
  { label: 'Calendar', to: '/admin/calendar', icon: CalendarDays },
  { label: 'Performance', to: '/admin/performance', icon: TrendingUp },
  { label: 'Reports', to: '/admin/reports', icon: FileText },
  { label: 'Notifications', to: '/admin/notifications', icon: Bell },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
]

export const EMPLOYEE_NAV: NavItem[] = [
  { label: 'Dashboard', to: '/employee/dashboard', icon: LayoutDashboard },
  { label: 'My Tasks', to: '/employee/tasks', icon: ListChecks },
  { label: 'Calendar', to: '/employee/calendar', icon: CalendarDays },
  { label: 'Notifications', to: '/employee/notifications', icon: Bell },
  { label: 'Profile', to: '/employee/profile', icon: User },
]

export function navForRole(role: Role): NavItem[] {
  return role === 'admin' ? ADMIN_NAV : EMPLOYEE_NAV
}

export function homeForRole(role: Role): string {
  return role === 'admin' ? '/admin/dashboard' : '/employee/dashboard'
}

export function titleForPath(pathname: string): string {
  const seg = pathname.split('/').filter(Boolean)
  const last = seg[seg.length - 1] ?? ''
  if (!last) return 'Dashboard'
  const nav = [...ADMIN_NAV, ...EMPLOYEE_NAV]
  const found = nav.find((n) => n.to === pathname)
  if (found) return found.label
  return last.charAt(0).toUpperCase() + last.slice(1)
}
