import type { ReactNode } from 'react'
import { Card } from './Card'
import { cn } from '../../lib/utils'

interface StatCardProps {
  label: string
  value: string | number
  icon: ReactNode
  iconClass?: string
  sub?: string
  subClass?: string
  loading?: boolean
}

export function StatCard({ label, value, icon, iconClass, sub, subClass, loading }: StatCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-500">{label}</p>
          {loading ? (
            <div className="mt-2 h-8 w-16 animate-pulse rounded bg-slate-200" />
          ) : (
            <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
          )}
          {sub && <p className={cn('mt-1 text-xs font-medium', subClass || 'text-slate-400')}>{sub}</p>}
        </div>
        <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', iconClass || 'bg-indigo-100 text-indigo-600')}>
          {icon}
        </div>
      </div>
    </Card>
  )
}
