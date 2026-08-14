import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import { cn } from '../../lib/utils'
import { useNotifications } from '../../hooks/useNotifications'
import { markAllNotificationsRead, markNotificationRead } from '../../services/notification.service'
import type { AppNotification } from '../../types'
import { timeAgo } from '../../lib/utils'

function notificationIcon(type: string) {
  const map: Record<string, string> = {
    task_assigned: 'bg-indigo-100 text-indigo-600',
    task_completed: 'bg-emerald-100 text-emerald-600',
    comment: 'bg-sky-100 text-sky-600',
    overdue: 'bg-rose-100 text-rose-600',
    deadline: 'bg-amber-100 text-amber-600',
    reassigned: 'bg-violet-100 text-violet-600',
    proof_uploaded: 'bg-teal-100 text-teal-600',
    system: 'bg-slate-100 text-slate-600',
  }
  return map[type] ?? 'bg-slate-100 text-slate-600'
}

export function NotificationBell({ userId }: { userId: string }) {
  const [open, setOpen] = useState(false)
  const { notifications, unread } = useNotifications(userId)
  const ref = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleClick = (n: AppNotification) => {
    markNotificationRead(n.id)
    setOpen(false)
    if (n.taskId) {
      const base = userId.startsWith('a') ? '/admin' : '/employee'
      navigate(`${base}/tasks/${n.taskId}`)
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-slate-700"
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="animate-fade-in absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-96">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h3 className="text-sm font-bold text-slate-900">Notifications</h3>
            {unread > 0 && (
              <button
                onClick={() => markAllNotificationsRead(userId)}
                className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Mark all read
              </button>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <Bell className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2 text-sm text-slate-500">No notifications yet</p>
              </div>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleClick(n)}
                  className={cn(
                    'flex w-full items-start gap-3 border-b border-slate-50 px-4 py-3 text-left transition hover:bg-slate-50',
                    !n.read && 'bg-indigo-50/50',
                  )}
                >
                  <span className={cn('mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', notificationIcon(n.type))}>
                    <Bell className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-slate-800">{n.title}</span>
                    <span className="block truncate text-xs text-slate-500">{n.message}</span>
                    <span className="mt-0.5 block text-[11px] font-medium text-slate-400">{timeAgo(n.createdAt)}</span>
                  </span>
                  {!n.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-indigo-500" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
