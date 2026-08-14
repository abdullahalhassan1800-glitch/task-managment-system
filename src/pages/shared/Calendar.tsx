import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  addDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import { ChevronLeft, ChevronRight, ListChecks } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { PriorityBadge, StatusBadge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/ui'
import { useTasks } from '../../hooks/useTasks'
import { toDateOnly } from '../../lib/utils'
import type { Task } from '../../types'

interface CalendarPageProps {
  employeeId?: string
  basePath: string
}

type View = 'month' | 'week' | 'day'

export function CalendarPage({ employeeId, basePath }: CalendarPageProps) {
  const { tasks, loading } = useTasks(employeeId)
  const [view, setView] = useState<View>('month')
  const [current, setCurrent] = useState(() => new Date())

  const byDate = useMemo(() => {
    const map = new Map<string, Task[]>()
    for (const t of tasks) {
      if (t.deleted || !t.dueDate) continue
      const arr = map.get(t.dueDate) ?? []
      arr.push(t)
      map.set(t.dueDate, arr)
    }
    return map
  }, [tasks])

  const monthDays = useMemo(() => {
    const start = startOfMonth(current)
    const end = endOfMonth(current)
    return eachDayOfInterval({ start, end })
  }, [current])

  const weekDays = useMemo(() => {
    const start = startOfWeek(current, { weekStartsOn: 1 })
    const end = endOfWeek(current, { weekStartsOn: 1 })
    return eachDayOfInterval({ start, end })
  }, [current])

  const dayTasks = byDate.get(toDateOnly(current)) ?? []

  const shift = (dir: 1 | -1) => {
    if (view === 'month') setCurrent((d) => new Date(d.getFullYear(), d.getMonth() + dir, 1))
    else if (view === 'week') setCurrent((d) => addDays(d, dir * 7))
    else setCurrent((d) => addDays(d, dir))
  }

  const gotoToday = () => setCurrent(new Date())

  const viewBtn = (v: View) => (
    <button
      onClick={() => setView(v)}
      className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${view === v ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
    >
      {v.charAt(0).toUpperCase() + v.slice(1)}
    </button>
  )

  const taskPill = (task: Task) => (
    <Link
      key={task.id}
      to={`${basePath}/tasks/${task.id}`}
      className={`block truncate rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-white ${priorityBg(task.priority)}`}
    >
      {task.title}
    </Link>
  )

  if (loading) {
    return (
      <div className="grid gap-2">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-lg bg-slate-200" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={gotoToday}>
            Today
          </Button>
          <Button variant="outline" size="icon" onClick={() => shift(-1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={() => shift(1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <h2 className="ml-1 text-xl font-bold text-slate-900">
            {view === 'month'
              ? format(current, 'MMMM yyyy')
              : view === 'week'
                ? `${format(weekDays[0], 'MMM d')} – ${format(weekDays[6], 'MMM d, yyyy')}`
                : format(current, 'EEEE, MMMM d, yyyy')}
          </h2>
        </div>
        <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          {viewBtn('month')}
          {viewBtn('week')}
          {viewBtn('day')}
        </div>
      </div>

      {view === 'month' && (
        <Card className="p-0">
          <div className="grid grid-cols-7 border-b border-slate-100 text-center text-xs font-bold uppercase tracking-wide text-slate-400">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <div key={d} className="py-3">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {Array.from({ length: (monthDays[0].getDay() + 6) % 7 }).map((_, i) => (
              <div key={`pad-${i}`} className="min-h-20 border border-slate-50 bg-slate-50/50 p-1.5" />
            ))}
            {monthDays.map((day) => {
              const key = toDateOnly(day)
              const items = byDate.get(key) ?? []
              return (
                <div
                  key={key}
                  onClick={() => { setCurrent(day); setView('day') }}
                  className={`min-h-20 cursor-pointer border border-slate-100 p-1.5 transition hover:bg-indigo-50/40 ${isSameMonth(day, current) ? '' : ''}`}
                >
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                      isToday(day) ? 'bg-indigo-600 text-white' : 'text-slate-700'
                    }`}
                  >
                    {format(day, 'd')}
                  </span>
                  <div className="mt-1 space-y-1">
                    {items.slice(0, 3).map(taskPill)}
                    {items.length > 3 && <p className="pl-1 text-[10px] font-bold text-slate-400">+{items.length - 3} more</p>}
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {view === 'week' && (
        <Card className="p-0">
          <div className="grid grid-cols-7 border-b border-slate-100">
            {weekDays.map((day) => (
              <div key={toDateOnly(day)} className={`p-2 text-center ${isToday(day) ? 'bg-indigo-50' : ''}`}>
                <p className="text-[11px] font-bold uppercase text-slate-400">{format(day, 'EEE')}</p>
                <p className={`text-sm font-bold ${isToday(day) ? 'text-indigo-600' : 'text-slate-700'}`}>{format(day, 'd')}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {weekDays.map((day) => {
              const key = toDateOnly(day)
              const items = byDate.get(key) ?? []
              return (
                <div key={key} className={`min-h-32 border-r border-slate-100 p-1.5 last:border-r-0 ${isToday(day) ? 'bg-indigo-50/40' : ''}`}>
                  <div className="space-y-1">
                    {items.map(taskPill)}
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {view === 'day' && (
        <Card>
          <div className="space-y-2 p-4">
            {dayTasks.length === 0 ? (
              <EmptyState icon={<ListChecks className="h-6 w-6" />} title="No tasks for this day" />
            ) : (
              dayTasks.map((t) => (
                <Link
                  key={t.id}
                  to={`${basePath}/tasks/${t.id}`}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-indigo-300 hover:bg-indigo-50/30"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-800">{t.title}</p>
                    <p className="text-xs text-slate-500">{t.assignedToName} · {t.dueTime || 'all day'}</p>
                  </div>
                  <PriorityBadge value={t.priority} />
                  <StatusBadge value={t.status} />
                </Link>
              ))
            )}
          </div>
        </Card>
      )}
    </div>
  )
}

function priorityBg(p: string): string {
  const map: Record<string, string> = {
    low: 'bg-slate-400',
    medium: 'bg-sky-500',
    high: 'bg-amber-500',
    urgent: 'bg-rose-500',
  }
  return map[p] ?? 'bg-slate-400'
}

export function isSameDayCheck(a: Date, b: Date): boolean {
  return isSameDay(a, b)
}
