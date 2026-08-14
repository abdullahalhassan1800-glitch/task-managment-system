import { useMemo, useState } from 'react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { Download, FileSpreadsheet } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui'
import { useTasks } from '../../hooks/useTasks'
import { useEmployees } from '../../hooks/useEmployees'
import { formatDate, nowISO } from '../../lib/utils'

interface ReportRow {
  task: string
  employee: string
  department: string
  priority: string
  status: string
  progress: string
  type: string
  dueDate: string
  completedAt: string
}

function buildRows(tasks: ReturnType<typeof useTasks>['tasks'], employees: ReturnType<typeof useEmployees>['employees']): ReportRow[] {
  const nameById = new Map(employees.map((e) => [e.id, e.fullName]))
  return tasks
    .filter((t) => !t.deleted)
    .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''))
    .map((t) => ({
      task: t.title,
      employee: t.assignedToName || nameById.get(t.assignedTo) || '—',
      department: t.department,
      priority: t.priority,
      status: t.status,
      progress: `${t.progress}%`,
      type: t.taskType,
      dueDate: formatDate(t.dueDate),
      completedAt: t.completedAt ? formatDate(t.completedAt) : '—',
    }))
}

export function AdminReportsPage() {
  const { tasks, loading } = useTasks()
  const { employees } = useEmployees()
  const [exporting, setExporting] = useState<'csv' | 'pdf' | null>(null)

  const rows = useMemo(() => buildRows(tasks, employees), [tasks, employees])

  const downloadCSV = () => {
    setExporting('csv')
    try {
      const headers = ['Task', 'Employee', 'Department', 'Priority', 'Status', 'Progress', 'Type', 'Due date', 'Completed']
      const lines = [
        headers.join(','),
        ...rows.map((r) =>
          [r.task, r.employee, r.department, r.priority, r.status, r.progress, r.type, r.dueDate, r.completedAt]
            .map((c) => `"${String(c).replace(/"/g, '""')}"`)
            .join(','),
        ),
      ]
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `tasks-report-${formatDate(nowISO())}.csv`
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setExporting(null)
    }
  }

  const downloadPDF = () => {
    setExporting('pdf')
    try {
      const doc = new jsPDF()
      doc.setFontSize(16)
      doc.text('DailyTask Manager — Tasks Report', 14, 16)
      doc.setFontSize(10)
      doc.setTextColor(100)
      doc.text(`Generated on ${formatDate(nowISO())} · ${rows.length} tasks`, 14, 23)
      autoTable(doc, {
        startY: 28,
        head: [['Task', 'Employee', 'Department', 'Priority', 'Status', 'Progress', 'Due date']],
        body: rows.map((r) => [r.task, r.employee, r.department, r.priority, r.status, r.progress, r.dueDate]),
        styles: { fontSize: 8 },
        headStyles: { fillColor: [79, 70, 229] },
      })
      doc.save(`tasks-report-${formatDate(nowISO())}.pdf`)
    } finally {
      setExporting(null)
    }
  }

  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-200" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Reports</h2>
          <p className="mt-0.5 text-sm text-slate-500">Export all tasks as CSV or PDF.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" icon={<FileSpreadsheet className="h-4 w-4" />} onClick={downloadCSV} disabled={exporting !== null}>
            {exporting === 'csv' ? 'Exporting...' : 'Export CSV'}
          </Button>
          <Button icon={<Download className="h-4 w-4" />} onClick={downloadPDF} disabled={exporting !== null}>
            {exporting === 'pdf' ? 'Exporting...' : 'Export PDF'}
          </Button>
        </div>
      </div>

      {rows.length === 0 ? (
        <Card>
          <EmptyState icon={<FileSpreadsheet className="h-6 w-6" />} title="No data to export" description="Create tasks to generate reports." />
        </Card>
      ) : (
        <Card className="p-0">
          <div className="max-h-[65vh] overflow-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-3">Task</th>
                  <th className="px-5 py-3">Employee</th>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Progress</th>
                  <th className="px-5 py-3">Due date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {rows.map((r, i) => (
                  <tr key={i} className="transition hover:bg-slate-50">
                    <td className="px-5 py-3 font-semibold text-slate-800">{r.task}</td>
                    <td className="px-5 py-3 text-slate-600">{r.employee}</td>
                    <td className="px-5 py-3 text-slate-500">{r.department}</td>
                    <td className="px-5 py-3 capitalize text-slate-600">{r.priority}</td>
                    <td className="px-5 py-3 capitalize text-slate-600">{r.status.replace('_', ' ')}</td>
                    <td className="px-5 py-3 font-bold text-slate-700">{r.progress}</td>
                    <td className="px-5 py-3 text-slate-500">{r.dueDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
