import type { ReactNode } from 'react'
import { Zap } from 'lucide-react'
import { Link } from 'react-router-dom'

export function AuthLayout({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Brand panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-slate-900 p-10 lg:flex">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-indigo-600/30 blur-3xl" />
        <div className="absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500 text-white shadow-lg shadow-indigo-500/40">
            <Zap className="h-6 w-6" />
          </div>
          <div>
            <p className="text-lg font-bold text-white">DailyTask</p>
            <p className="text-xs font-medium text-slate-400">Manager</p>
          </div>
        </div>
        <div className="relative">
          <h1 className="max-w-md text-4xl font-extrabold leading-tight text-white">
            Keep every employee on track with daily tasks.
          </h1>
          <p className="mt-4 max-w-md text-slate-400">
            Assign tasks, track progress, manage recurring work, upload proofs and measure team performance — all in one place.
          </p>
        </div>
        <div className="relative flex items-center gap-6 text-xs font-medium text-slate-400">
          <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Task assignment</span>
          <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Recurring tasks</span>
          <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Reports & analytics</span>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex w-full items-center justify-center px-4 py-10 lg:w-1/2">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 text-white">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-bold text-slate-900">DailyTask Manager</p>
            </div>
          </div>
          {children}
          {footer && <div className="mt-6 text-center text-sm text-slate-500">{footer}</div>}
          <p className="mt-8 text-center text-xs text-slate-400">
            &copy; {new Date().getFullYear()} DailyTask Manager. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
}

export function AuthLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="font-semibold text-indigo-600 hover:text-indigo-700">
      {children}
    </Link>
  )
}
