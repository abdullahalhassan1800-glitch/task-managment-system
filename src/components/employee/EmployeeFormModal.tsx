import { useEffect, useState, type FormEvent } from 'react'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { useSettings } from '../../hooks/useSettings'
import { DESIGNATIONS, EMPLOYEE_STATUSES } from '../../lib/constants'
import { todayDateOnly } from '../../lib/utils'
import type { Employee } from '../../types'

export interface EmployeeFormValues {
  fullName: string
  email: string
  phone: string
  department: string
  designation: string
  profilePhoto?: string
  status: 'active' | 'inactive'
  joiningDate: string
  createAccount: boolean
  password: string
}

interface EmployeeFormModalProps {
  open: boolean
  onClose: () => void
  employee?: Employee | null
  onSubmit: (values: EmployeeFormValues) => Promise<void>
  submitting?: boolean
}

export function EmployeeFormModal({ open, onClose, employee, onSubmit, submitting }: EmployeeFormModalProps) {
  const { settings } = useSettings()
  const [values, setValues] = useState<EmployeeFormValues>({
    fullName: '',
    email: '',
    phone: '',
    department: '',
    designation: '',
    status: 'active',
    joiningDate: todayDateOnly(),
    createAccount: false,
    password: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return
    setErrors({})
    if (employee) {
      setValues({
        fullName: employee.fullName,
        email: employee.email,
        phone: employee.phone,
        department: employee.department,
        designation: employee.designation,
        profilePhoto: employee.profilePhoto,
        status: employee.status,
        joiningDate: employee.joiningDate || todayDateOnly(),
        createAccount: false,
        password: '',
      })
    } else {
      setValues({
        fullName: '',
        email: '',
        phone: '',
        department: '',
        designation: '',
        status: 'active',
        joiningDate: todayDateOnly(),
        createAccount: true,
        password: '',
      })
    }
  }, [open, employee])

  const departments = settings?.departments ?? ['Sales', 'Marketing', 'Development', 'Customer Support', 'Operations', 'Accounts', 'Other']

  const validate = () => {
    const e: Record<string, string> = {}
    if (!values.fullName.trim()) e.fullName = 'Full name is required'
    if (!values.email.trim()) e.email = 'Email is required'
    else if (!/^\S+@\S+\.\S+$/.test(values.email)) e.email = 'Enter a valid email'
    if (!values.phone.trim()) e.phone = 'Phone is required'
    if (!values.department) e.department = 'Select a department'
    if (!values.designation) e.designation = 'Select a designation'
    if (values.createAccount && values.password.length < 6) e.password = 'Password must be at least 6 characters'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = (ev: FormEvent) => {
    ev.preventDefault()
    if (!validate()) return
    onSubmit(values)
  }

  const set = <K extends keyof EmployeeFormValues>(key: K, value: EmployeeFormValues[K]) =>
    setValues((v) => ({ ...v, [key]: value }))

  return (
    <Modal open={open} onClose={onClose} title={employee ? 'Edit Employee' : 'Add Employee'} size="lg">
      <form onSubmit={submit} className="space-y-4">
        <Input
          label="Full name *"
          placeholder="e.g. Rahul Sharma"
          value={values.fullName}
          onChange={(e) => set('fullName', e.target.value)}
          error={errors.fullName}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Email *"
            type="email"
            placeholder="employee@company.com"
            value={values.email}
            onChange={(e) => set('email', e.target.value)}
            error={errors.email}
            disabled={Boolean(employee)}
          />
          <Input
            label="Phone *"
            placeholder="+91 98xxx xxxxx"
            value={values.phone}
            onChange={(e) => set('phone', e.target.value)}
            error={errors.phone}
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
            label="Designation *"
            placeholder="Select designation"
            value={values.designation}
            onChange={(e) => set('designation', e.target.value)}
            error={errors.designation}
            options={DESIGNATIONS.map((d) => ({ value: d, label: d }))}
          />
          <Select
            label="Status"
            value={values.status}
            onChange={(e) => set('status', e.target.value as 'active' | 'inactive')}
            options={EMPLOYEE_STATUSES.map((s) => ({ value: s.value, label: s.label }))}
          />
          <Input
            label="Joining date"
            type="date"
            value={values.joiningDate}
            onChange={(e) => set('joiningDate', e.target.value)}
          />
          <Input
            label="Profile photo URL"
            placeholder="https://..."
            value={values.profilePhoto || ''}
            onChange={(e) => set('profilePhoto', e.target.value)}
          />
        </div>

        {!employee && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-800">Create login account</p>
                <p className="text-xs text-slate-500">The employee will be able to log in with these credentials.</p>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  checked={values.createAccount}
                  onChange={(e) => set('createAccount', e.target.checked)}
                  className="peer sr-only"
                />
                <div className="h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-indigo-600" />
                <div className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition peer-checked:translate-x-5" />
              </label>
            </div>
            {values.createAccount && (
              <Input
                className="mt-3"
                label="Temporary password"
                type="text"
                placeholder="min 6 characters"
                value={values.password}
                onChange={(e) => set('password', e.target.value)}
                error={errors.password}
              />
            )}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {employee ? 'Save changes' : 'Add employee'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
