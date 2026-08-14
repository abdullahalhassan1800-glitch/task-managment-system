import { insertRow, selectOne, subscribeRows, updateRows } from '../supabase/db'
import { supabase } from '../supabase/config'
import type { AppSettings } from '../types'
import { nowISO } from '../lib/utils'
import { DEFAULT_DEPARTMENTS } from '../lib/constants'

export function defaultSettings(): AppSettings {
  return {
    companyName: 'My Company',
    adminName: '',
    adminEmail: '',
    departments: [...DEFAULT_DEPARTMENTS],
    priorities: ['low', 'medium', 'high', 'urgent'],
    notificationsEnabled: true,
    workStart: '09:00',
    workEnd: '18:00',
    defaultDeadlineDays: 1,
    updatedAt: nowISO(),
  }
}

function fromRow(row: Record<string, unknown> | null): AppSettings {
  if (!row) return defaultSettings()
  return {
    companyName: (row.company_name as string) ?? 'My Company',
    companyLogo: (row.company_logo as string) ?? undefined,
    adminName: (row.admin_name as string) ?? '',
    adminEmail: (row.admin_email as string) ?? '',
    adminPhone: (row.admin_phone as string) ?? undefined,
    departments: (row.departments as string[]) ?? DEFAULT_DEPARTMENTS,
    priorities: (row.priorities as string[]) ?? ['low', 'medium', 'high', 'urgent'],
    notificationsEnabled: row.notifications_enabled !== false,
    workStart: (row.work_start as string) ?? '09:00',
    workEnd: (row.work_end as string) ?? '18:00',
    defaultDeadlineDays: (row.default_deadline_days as number) ?? 1,
    updatedAt: (row.updated_at as string) ?? nowISO(),
  }
}

export async function getSettings(): Promise<AppSettings> {
  const row = await selectOne<Record<string, unknown>>('settings', [{ column: 'id', value: 1 }])
  if (row) return fromRow(row)
  await ensureSettings()
  return defaultSettings()
}

export function subscribeSettings(onData: (settings: AppSettings) => void): (() => void) | null {
  if (!supabase) return null
  return subscribeRows<Record<string, unknown>>('settings', (rows) => onData(fromRow(rows[0] ?? null)))
}

export async function updateSettings(patch: Partial<AppSettings>): Promise<void> {
  const row: Record<string, unknown> = { updated_at: nowISO() }
  if (patch.companyName !== undefined) row.company_name = patch.companyName
  if (patch.companyLogo !== undefined) row.company_logo = patch.companyLogo
  if (patch.adminName !== undefined) row.admin_name = patch.adminName
  if (patch.adminEmail !== undefined) row.admin_email = patch.adminEmail
  if (patch.adminPhone !== undefined) row.admin_phone = patch.adminPhone
  if (patch.departments !== undefined) row.departments = patch.departments
  if (patch.priorities !== undefined) row.priorities = patch.priorities
  if (patch.notificationsEnabled !== undefined) row.notifications_enabled = patch.notificationsEnabled
  if (patch.workStart !== undefined) row.work_start = patch.workStart
  if (patch.workEnd !== undefined) row.work_end = patch.workEnd
  if (patch.defaultDeadlineDays !== undefined) row.default_deadline_days = patch.defaultDeadlineDays
  await updateRows('settings', row, [{ column: 'id', value: 1 }])
}

export async function ensureSettings(): Promise<void> {
  const row = await selectOne<Record<string, unknown>>('settings', [{ column: 'id', value: 1 }])
  if (row) return
  const def = defaultSettings()
  await insertRow('settings', {
    id: 1,
    company_name: def.companyName,
    departments: def.departments,
    priorities: def.priorities,
    notifications_enabled: def.notificationsEnabled,
    work_start: def.workStart,
    work_end: def.workEnd,
    default_deadline_days: def.defaultDeadlineDays,
    updated_at: def.updatedAt,
  })
}
