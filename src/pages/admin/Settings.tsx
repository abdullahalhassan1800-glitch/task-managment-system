import { useState } from 'react'
import { Plus, Save, X } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { useSettings } from '../../hooks/useSettings'
import { useToast } from '../../context/ToastContext'
import { updateSettings } from '../../services/settings.service'

export function AdminSettingsPage() {
  const { settings, loading } = useSettings()
  const { showToast } = useToast()

  const [companyName, setCompanyName] = useState('')
  const [departments, setDepartments] = useState<string[]>([])
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [workStart, setWorkStart] = useState('09:00')
  const [workEnd, setWorkEnd] = useState('18:00')
  const [defaultDeadlineDays, setDefaultDeadlineDays] = useState(1)
  const [newDept, setNewDept] = useState('')
  const [saving, setSaving] = useState(false)

  const hydrated = settings != null && !loading

  const resetFromSettings = () => {
    if (!settings) return
    setCompanyName(settings.companyName ?? '')
    setDepartments(settings.departments ?? [])
    setNotificationsEnabled(settings.notificationsEnabled)
    setWorkStart(settings.workStart)
    setWorkEnd(settings.workEnd)
    setDefaultDeadlineDays(settings.defaultDeadlineDays)
  }

  const [initialized, setInitialized] = useState(false)
  if (settings && !initialized) {
    setInitialized(true)
    resetFromSettings()
  }

  const addDepartment = () => {
    const v = newDept.trim()
    if (!v) return
    if (departments.some((d) => d.toLowerCase() === v.toLowerCase())) return
    setDepartments((d) => [...d, v])
    setNewDept('')
  }

  const save = async () => {
    setSaving(true)
    try {
      await updateSettings({
        companyName,
        departments,
        notificationsEnabled,
        workStart,
        workEnd,
        defaultDeadlineDays,
      })
      showToast('Settings saved')
    } catch {
      showToast('Could not save settings', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (!hydrated) {
    return (
      <div className="grid gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-200" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Settings</h2>
        <p className="mt-0.5 text-sm text-slate-500">Company and workspace preferences.</p>
      </div>

      <Card>
        <h3 className="mb-4 text-lg font-bold text-slate-900">Company</h3>
        <div className="max-w-xl">
          <label className="mb-1 block text-sm font-semibold text-slate-700">Company name</label>
          <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="My Company" />
        </div>
      </Card>

      <Card>
        <h3 className="mb-4 text-lg font-bold text-slate-900">Departments</h3>
        <div className="flex max-w-xl gap-2">
          <Input value={newDept} onChange={(e) => setNewDept(e.target.value)} placeholder="New department name" onKeyDown={(e) => e.key === 'Enter' && addDepartment()} />
          <Button variant="outline" icon={<Plus className="h-4 w-4" />} onClick={addDepartment}>
            Add
          </Button>
        </div>
        <div className="mt-4 flex max-w-xl flex-wrap gap-2">
          {departments.map((d) => (
            <span key={d} className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700">
              {d}
              <button onClick={() => setDepartments((list) => list.filter((x) => x !== d))} className="text-slate-400 hover:text-rose-500">
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="mb-4 text-lg font-bold text-slate-900">Work schedule</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Work start</label>
            <Select
              value={workStart}
              onChange={(e) => setWorkStart(e.target.value)}
              options={Array.from({ length: 12 }, (_, i) => {
                const v = `${String(i + 8).padStart(2, '0')}:00`
                return { value: v, label: v }
              })}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Work end</label>
            <Select
              value={workEnd}
              onChange={(e) => setWorkEnd(e.target.value)}
              options={Array.from({ length: 10 }, (_, i) => {
                const v = `${String(i + 13).padStart(2, '0')}:00`
                return { value: v, label: v }
              })}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Default deadline (days)</label>
            <Input
              type="number"
              min={0}
              max={30}
              value={defaultDeadlineDays}
              onChange={(e) => setDefaultDeadlineDays(Number(e.target.value))}
            />
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Notifications</h3>
            <p className="text-sm text-slate-500">Enable due-date reminder notifications for employees.</p>
          </div>
          <button
            onClick={() => setNotificationsEnabled((v) => !v)}
            className={`relative h-7 w-12 rounded-full transition ${notificationsEnabled ? 'bg-emerald-500' : 'bg-slate-300'}`}
          >
            <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${notificationsEnabled ? 'left-6' : 'left-1'}`} />
          </button>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button icon={<Save className="h-4 w-4" />} onClick={save} disabled={saving}>
          {saving ? 'Saving...' : 'Save settings'}
        </Button>
      </div>
    </div>
  )
}
