import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL ?? ''
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''

export function isSupabaseConfigured(): boolean {
  return Boolean(url) && Boolean(anonKey) && !url.includes('YOUR_PROJECT') && !anonKey.startsWith('YOUR_')
}

export const supabase: SupabaseClient | null = isSupabaseConfigured() ? createClient(url, anonKey) : null
