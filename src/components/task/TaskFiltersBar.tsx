import { Search } from 'lucide-react'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import type { TaskFilters } from '../../types'
import { PRIORITIES, STATUSES, TASK_TYPES } from '../../lib/constants'
import type { Employee } from '../../types'

interface TaskFiltersBarProps {
  filters: TaskFilters
  onChange: (filters: TaskFilters) => void
  employees: Employee[]
  departments: string[]
  compact?: boolean
  hideEmployee?: boolean
  hideDepartment?: boolean
}

export function TaskFiltersBar({ filters, onChange, employees, departments, compact, hideEmployee, hideDepartment }: TaskFiltersBarProps) {
  const set = <K extends keyof TaskFilters>(key: K, value: TaskFilters[K]) => onChange({ ...filters, [key]: value })

  const sortOptions = [
    { value: 'newest', label: 'Newest first' },
    { value: 'oldest', label: 'Oldest first' },
    { value: 'deadline', label: 'Deadline' },
    { value: 'priority', label: 'Priority' },
  ]

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className={`grid gap-3 ${compact ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5'}`}>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search task title..."
            value={filters.search}
            onChange={(e) => set('search', e.target.value)}
            className="pl-9"
          />
        </div>
        {!hideEmployee && (
          <Select
            placeholder="Employee"
            value={filters.employee}
            onChange={(e) => set('employee', e.target.value)}
            options={employees.map((e) => ({ value: e.id, label: e.fullName }))}
          />
        )}
        {!hideDepartment && (
          <Select
            placeholder="Department"
            value={filters.department}
            onChange={(e) => set('department', e.target.value)}
            options={departments.map((d) => ({ value: d, label: d }))}
          />
        )}
        <Select
          placeholder="Status"
          value={filters.status}
          onChange={(e) => set('status', e.target.value)}
          options={STATUSES.map((s) => ({ value: s.value, label: s.label }))}
        />
        {!compact && (
          <>
            <Select
              placeholder="Priority"
              value={filters.priority}
              onChange={(e) => set('priority', e.target.value)}
              options={PRIORITIES.map((p) => ({ value: p.value, label: p.label }))}
            />
            <Select
              placeholder="Task type"
              value={filters.taskType}
              onChange={(e) => set('taskType', e.target.value)}
              options={TASK_TYPES.map((t) => ({ value: t.value, label: t.label }))}
            />
            <Input type="date" label="From" value={filters.from} onChange={(e) => set('from', e.target.value)} />
            <Input type="date" label="To" value={filters.to} onChange={(e) => set('to', e.target.value)} />
          </>
        )}
        <Select
          placeholder="Sort by"
          value={filters.sort}
          onChange={(e) => set('sort', e.target.value as TaskFilters['sort'])}
          options={sortOptions}
        />
      </div>
    </div>
  )
}
