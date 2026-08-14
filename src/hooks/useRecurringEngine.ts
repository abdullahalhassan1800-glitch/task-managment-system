import { useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { processRecurringTasks, markOverdueTasks, notifyUpcomingDeadlines } from '../services/recurring.service'

/**
 * Runs the recurring-task generation + overdue sync + deadline reminders
 * while the user is authenticated. Runs on mount and every 5 minutes.
 * NOTE: For production-scale reliability, mirror this with a scheduled
 * function (Supabase scheduled webhook) that calls processRecurringTasks().
 */
export function useRecurringEngine() {
  const { user, loading } = useAuth()
  const ran = useRef<string | null>(null)

  useEffect(() => {
    if (loading || !user) return
    if (ran.current === user.id) return
    ran.current = user.id

    const run = async () => {
      try {
        await processRecurringTasks()
      } catch {
        /* transient */
      }
      try {
        await markOverdueTasks()
      } catch {
        /* transient */
      }
      try {
        await notifyUpcomingDeadlines()
      } catch {
        /* transient */
      }
    }
    run()
    const t = setInterval(run, 5 * 60 * 1000)
    return () => clearInterval(t)
  }, [user, loading])
}
