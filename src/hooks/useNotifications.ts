import { useEffect, useState } from 'react'
import { subscribeAllNotifications } from '../services/notification.service'
import type { AppNotification } from '../types'

export function useNotifications(userId: string) {
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    let unsub: (() => void) | null = null
    const sub = subscribeAllNotifications(userId, (data) => {
      setNotifications(data)
      setLoading(false)
    })
    if (!sub) {
      setLoading(false)
      return
    }
    unsub = sub
    return () => {
      unsub?.()
    }
  }, [userId])

  const unread = notifications.filter((n) => !n.read).length
  return { notifications, unread, loading }
}
