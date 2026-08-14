import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

export function Badge({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold', className)}>
      {children}
    </span>
  )
}

export function PriorityBadge({ value }: { value: string }) {
  const map: Record<string, string> = {
    low: 'bg-slate-100 text-slate-600',
    medium: 'bg-sky-100 text-sky-700',
    high: 'bg-amber-100 text-amber-700',
    urgent: 'bg-rose-100 text-rose-700',
  }
  return <Badge className={map[value] ?? map.low}>{value.replace('_', ' ')}</Badge>
}

export function StatusBadge({ value }: { value: string }) {
  const map: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    in_progress: 'bg-sky-100 text-sky-700',
    completed: 'bg-emerald-100 text-emerald-700',
    overdue: 'bg-rose-100 text-rose-700',
    cancelled: 'bg-slate-200 text-slate-600',
  }
  return <Badge className={map[value] ?? map.pending}>{value.replace('_', ' ')}</Badge>
}

export function TypeBadge({ value }: { value: string }) {
  const map: Record<string, string> = {
    one_time: 'bg-slate-100 text-slate-600',
    daily: 'bg-violet-100 text-violet-700',
    weekly: 'bg-indigo-100 text-indigo-700',
    monthly: 'bg-fuchsia-100 text-fuchsia-700',
  }
  return <Badge className={map[value] ?? map.one_time}>{value.replace('_', ' ')}</Badge>
}
