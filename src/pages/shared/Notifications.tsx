import { Bell, CheckCheck } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui'
import { useNotifications } from '../../hooks/useNotifications'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { markAllNotificationsRead, markNotificationRead } from '../../services/notification.service'
import { timeAgo } from '../../lib/utils'

const TYPE_STYLES: Record<string, string> = {
  task_assigned: 'bg-indigo-100 text-indigo-700',
  task_updated: 'bg-sky-100 text-sky-700',
  task_completed: 'bg-emerald-100 text-emerald-700',
  deadline_approaching: 'bg-amber-100 text-amber-700',
  overdue: 'bg-rose-100 text-rose-700',
  comment: 'bg-slate-100 text-slate-600',
}

export function NotificationsPage() {
  const { user } = useAuth()
  const { notifications, unread, loading } = useNotifications(user!.id)
  const { showToast } = useToast()

  const markAll = async () => {
    await markAllNotificationsRead(user!.id)
    showToast('All notifications marked as read')
  }

  const markOne = async (id: string) => {
    await markNotificationRead(id)
  }

  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-2xl bg-slate-200" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Notifications</h2>
          <p className="mt-0.5 text-sm text-slate-500">{unread > 0 ? `${unread} unread` : 'You are all caught up'}</p>
        </div>
        {unread > 0 && (
          <Button variant="outline" icon={<CheckCheck className="h-4 w-4" />} onClick={markAll}>
            Mark all read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <Card>
          <EmptyState icon={<Bell className="h-6 w-6" />} title="No notifications" description="Notifications for new tasks and deadlines will appear here." />
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <button
              key={n.id}
              onClick={() => !n.read && markOne(n.id)}
              className={`block w-full rounded-2xl border p-4 text-left transition ${
                n.read ? 'border-slate-100 bg-white' : 'border-indigo-200 bg-indigo-50/40'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${TYPE_STYLES[n.type] ?? 'bg-slate-100 text-slate-600'}`}>
                  <Bell className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className={`text-sm ${n.read ? 'text-slate-600' : 'font-semibold text-slate-900'}`}>{n.message}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{timeAgo(n.createdAt)}</p>
                </div>
                {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-indigo-500" />}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
