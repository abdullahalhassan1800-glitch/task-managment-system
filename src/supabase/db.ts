import type { RealtimeChannel } from '@supabase/supabase-js'
import { supabase } from './config'

export interface WhereFilter {
  column: string
  value: unknown
}

export interface QueryOptions {
  orderBy?: string
  ascending?: boolean
  where?: WhereFilter[]
  limit?: number
}

function applyQuery(q: any, options?: QueryOptions): any {
  options?.where?.forEach((w) => {
    q = q.eq(w.column, w.value)
  })
  if (options?.orderBy) q = q.order(options.orderBy, { ascending: options.ascending ?? true })
  if (options?.limit) q = q.limit(options.limit)
  return q
}

export async function selectRows<T>(table: string, options?: QueryOptions): Promise<T[]> {
  if (!supabase) return []
  let q = supabase.from(table).select('*')
  q = applyQuery(q, options)
  const { data, error } = await q
  if (error) {
    console.error(`[db] select ${table}:`, error.message)
    return []
  }
  return (data ?? []) as T[]
}

export async function selectOne<T>(table: string, where: WhereFilter[]): Promise<T | null> {
  if (!supabase) return null
  let q = supabase.from(table).select('*')
  q = applyQuery(q, { where })
  const { data, error } = await q.limit(1).maybeSingle()
  if (error || !data) return null
  return data as T
}

export async function insertRow(table: string, row: Record<string, unknown>): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured')
  const { error } = await supabase.from(table).insert(row)
  if (error) throw new Error(error.message)
}

export async function insertRows(table: string, rows: Array<Record<string, unknown>>): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured')
  const { error } = await supabase.from(table).insert(rows)
  if (error) throw new Error(error.message)
}

export async function updateRows(table: string, patch: Record<string, unknown>, where: WhereFilter[]): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured')
  let q = supabase.from(table).update(patch)
  q = applyQuery(q, { where })
  const { error } = await q
  if (error) throw new Error(error.message)
}

export async function deleteRows(table: string, where: WhereFilter[]): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured')
  let q = supabase.from(table).delete()
  q = applyQuery(q, { where })
  const { error } = await q
  if (error) throw new Error(error.message)
}

export interface SubscribeOptions {
  orderBy?: string
  ascending?: boolean
  where?: WhereFilter[]
  limit?: number
}

/**
 * Subscribes to a table: fetches the initial rows and reloads on every
 * insert/update/delete via Supabase Realtime. Requires the table to be added
 * to the `supabase_realtime` publication (see supabase/schema.sql).
 */
export function subscribeRows<T>(table: string, onData: (rows: T[]) => void, options?: SubscribeOptions): () => void {
  let active = true
  let channel: RealtimeChannel | null = null

  const load = async () => {
    if (!supabase) {
      onData([])
      return
    }
    let q = supabase.from(table).select('*')
    q = applyQuery(q, options)
    const { data, error } = await q
    if (active && !error && data) onData(data as T[])
  }

  load()

  if (supabase) {
    const filter = options?.where?.map((w) => `${w.column}=eq.${String(w.value)}`).join(' and ')
    channel = supabase
      .channel(`rows:${table}:${Math.random().toString(36).slice(2, 8)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table, filter: filter || undefined }, () => load())
      .subscribe()
  }

  return () => {
    active = false
    if (channel) supabase?.removeChannel(channel)
  }
}
