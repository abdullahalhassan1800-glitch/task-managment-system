import { useEffect, useState } from 'react'
import { Briefcase, Building2, CalendarDays, Mail, Phone, UserRound } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Avatar } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { getEmployee } from '../../services/employee.service'
import { formatDate } from '../../lib/utils'
import type { Employee } from '../../types'

export function ProfilePage() {
  const { user } = useAuth()
  const [employee, setEmployee] = useState<Employee | null>(null)

  useEffect(() => {
    let mounted = true
    if (user?.role === 'employee' && user.employeeId) {
      getEmployee(user.employeeId).then((e) => {
        if (mounted) setEmployee(e)
      })
    }
    return () => {
      mounted = false
    }
  }, [user])

  if (!user) return null

  const info: { icon: React.ReactNode; label: string; value: string }[] = [
    { icon: <Mail className="h-4 w-4" />, label: 'Email', value: user.email },
    { icon: <Briefcase className="h-4 w-4" />, label: 'Role', value: user.role === 'admin' ? 'Administrator' : employee?.designation ?? 'Employee' },
    { icon: <Building2 className="h-4 w-4" />, label: 'Department', value: user.role === 'admin' ? 'Management' : employee?.department ?? '—' },
    { icon: <CalendarDays className="h-4 w-4" />, label: 'Joined', value: employee?.joiningDate ? formatDate(employee.joiningDate) : formatDate(user.createdAt) },
    { icon: <Phone className="h-4 w-4" />, label: 'Phone', value: user.role === 'admin' ? '—' : employee?.phone ?? '—' },
  ]

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-bold text-slate-900">Profile</h2>

      <Card>
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <Avatar name={user.fullName} size="lg" />
          <div className="flex-1">
            <h3 className="text-xl font-bold text-slate-900">{user.fullName}</h3>
            <p className="text-sm text-slate-500">{user.role === 'admin' ? 'Administrator' : employee?.designation ?? 'Employee'}</p>
          </div>
        </div>
      </Card>

      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          {info.map((item) => (
            <div key={item.label} className="flex items-center gap-3 rounded-xl border border-slate-100 p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                {item.icon}
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{item.label}</p>
                <p className="text-sm font-bold text-slate-800">{item.value}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <div className="flex items-start gap-3">
          <UserRound className="mt-0.5 h-4 w-4 text-slate-400" />
          <div className="text-sm leading-relaxed text-slate-600">
            <p className="font-semibold text-slate-800">Account details</p>
            <p className="mt-1">
              Your account is managed by the administrator. Contact them to update your name, department or contact information.
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
