import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Plus, Search, Trash2, UserPlus, Users } from 'lucide-react'
import { Card, CardBody } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Avatar, EmptyState } from '../../components/ui'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { EmployeeFormModal, type EmployeeFormValues } from '../../components/employee/EmployeeFormModal'
import { useEmployees } from '../../hooks/useEmployees'
import { useSettings } from '../../hooks/useSettings'
import { useToast } from '../../context/ToastContext'
import { createEmployee, deleteEmployee, updateEmployee } from '../../services/employee.service'
import { formatDate } from '../../lib/utils'
import type { Employee } from '../../types'

export function AdminEmployeesPage() {
  const { employees, loading } = useEmployees()
  const { settings } = useSettings()
  const { showToast } = useToast()
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Employee | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState<Employee | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const departments = settings?.departments ?? []

  const filtered = useMemo(() => {
    return employees.filter((e) => {
      if (search.trim()) {
        const q = search.toLowerCase()
        if (!e.fullName.toLowerCase().includes(q) && !e.email.toLowerCase().includes(q) && !e.designation.toLowerCase().includes(q)) return false
      }
      if (deptFilter && e.department !== deptFilter) return false
      if (statusFilter && e.status !== statusFilter) return false
      return true
    })
  }, [employees, search, deptFilter, statusFilter])

  const handleSubmit = async (values: EmployeeFormValues) => {
    setSubmitting(true)
    try {
      if (editing) {
        await updateEmployee(editing.id, {
          fullName: values.fullName,
          email: values.email,
          phone: values.phone,
          department: values.department,
          designation: values.designation,
          profilePhoto: values.profilePhoto,
          status: values.status,
          joiningDate: values.joiningDate,
        })
        showToast('Employee updated')
      } else {
        await createEmployee({
          fullName: values.fullName,
          email: values.email,
          phone: values.phone,
          department: values.department,
          designation: values.designation,
          profilePhoto: values.profilePhoto,
          status: values.status,
          joiningDate: values.joiningDate,
          createAccount: values.createAccount,
          password: values.password,
        })
        showToast('Employee added')
      }
      setModalOpen(false)
      setEditing(null)
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Operation failed', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleting) return
    setDeleteLoading(true)
    try {
      await deleteEmployee(deleting.id)
      showToast('Employee removed')
      setDeleting(null)
    } catch {
      showToast('Could not delete employee', 'error')
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Employees</h2>
          <p className="mt-0.5 text-sm text-slate-500">{filtered.length} of {employees.length} employees shown.</p>
        </div>
        <Button
          icon={<Plus className="h-4 w-4" />}
          onClick={() => {
            setEditing(null)
            setModalOpen(true)
          }}
        >
          Add Employee
        </Button>
      </div>

      <Card>
        <CardBody>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search by name, email, designation..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select
              placeholder="All departments"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              options={departments.map((d) => ({ value: d, label: d }))}
            />
            <Select
              placeholder="All statuses"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
              ]}
            />
          </div>
        </CardBody>
      </Card>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white p-5" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title="No employees found"
            description="Add your first employee or adjust your filters."
            action={
              <Button icon={<UserPlus className="h-4 w-4" />} onClick={() => setModalOpen(true)}>
                Add Employee
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((e) => (
            <Card key={e.id} className="transition-shadow hover:shadow-md">
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <Avatar name={e.fullName} photo={e.profilePhoto} size="lg" />
                  <div className="flex items-center gap-1">
                    <Link
                      to={`/admin/employees/${e.id}`}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                      title="View profile"
                    >
                      <UserPlus className="h-4 w-4" />
                    </Link>
                    <button
                      onClick={() => {
                        setEditing(e)
                        setModalOpen(true)
                      }}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeleting(e)}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900">{e.fullName}</h3>
                <p className="text-sm text-slate-500">{e.designation}</p>
                <div className="mt-3 space-y-1 text-sm text-slate-500">
                  <p className="truncate">{e.email}</p>
                  <p>{e.phone}</p>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">{e.department}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${e.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {e.status}
                  </span>
                  <span className="ml-auto text-xs text-slate-400">{formatDate(e.joiningDate)}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <EmployeeFormModal open={modalOpen} onClose={() => { setModalOpen(false); setEditing(null) }} employee={editing} onSubmit={handleSubmit} submitting={submitting} />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete employee"
        message={`Are you sure you want to delete ${deleting?.fullName ?? ''}? This removes their record from the system.`}
        confirmLabel="Delete"
        danger
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}
