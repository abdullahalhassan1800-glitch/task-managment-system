import { insertRow, subscribeRows } from '../supabase/db'
import { activityFromRow, type ActivityRow } from '../supabase/mappers'
import { supabase } from '../supabase/config'
import type { ActivityLog } from '../types'
import { nowISO, uid } from '../lib/utils'

export interface LogActivityInput {
  action: string
  description: string
  userId: string
  userName: string
  taskId?: string
  employeeId?: string
}

export async function logActivity(input: LogActivityInput): Promise<void> {
  if (!supabase) return
  await insertRow('activity_logs', {
    id: uid(),
    action: input.action,
    description: input.description,
    user_id: input.userId,
    user_name: input.userName,
    task_id: input.taskId,
    employee_id: input.employeeId,
    created_at: nowISO(),
  })
}

export function subscribeActivityLogs(onData: (logs: ActivityLog[]) => void): (() => void) | null {
  if (!supabase) return null
  return subscribeRows<ActivityRow>('activity_logs', (rows) => onData(rows.map(activityFromRow)), {
    orderBy: 'created_at',
    ascending: false,
  })
}
