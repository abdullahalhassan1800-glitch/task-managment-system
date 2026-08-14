import { insertRow, subscribeRows, updateRows } from '../supabase/db'
import { notificationFromRow, type NotificationRow } from '../supabase/mappers'
import { supabase } from '../supabase/config'
import type { AppNotification } from '../types'
import { nowISO, uid } from '../lib/utils'

export interface CreateNotificationInput {
  userId: string
  type: string
  title: string
  message: string
  taskId?: string
}

export async function createNotification(input: CreateNotificationInput): Promise<void> {
  if (!supabase) return
  const n: AppNotification = {
    id: uid(),
    userId: input.userId,
    type: input.type,
    title: input.title,
    message: input.message,
    taskId: input.taskId,
    read: false,
    createdAt: nowISO(),
  }
  await insertRow('notifications', {
    id: n.id,
    user_id: n.userId,
    type: n.type,
    title: n.title,
    message: n.message,
    task_id: n.taskId,
    read: n.read,
    created_at: n.createdAt,
  })
}

export function subscribeNotifications(userId: string, onData: (notifications: AppNotification[]) => void): (() => void) | null {
  if (!supabase) return null
  return subscribeRows<NotificationRow>('notifications', (rows) => onData(rows.map(notificationFromRow)), {
    orderBy: 'created_at',
    ascending: false,
    where: [
      { column: 'user_id', value: userId },
      { column: 'read', value: false },
    ],
  })
}

export function subscribeAllNotifications(userId: string, onData: (notifications: AppNotification[]) => void): (() => void) | null {
  if (!supabase) return null
  return subscribeRows<NotificationRow>('notifications', (rows) => onData(rows.map(notificationFromRow)), {
    orderBy: 'created_at',
    ascending: false,
    where: [{ column: 'user_id', value: userId }],
  })
}

export async function markNotificationRead(id: string): Promise<void> {
  await updateRows('notifications', { read: true }, [{ column: 'id', value: id }])
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  await updateRows('notifications', { read: true }, [
    { column: 'user_id', value: userId },
    { column: 'read', value: false },
  ])
}
