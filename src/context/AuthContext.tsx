import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase, isSupabaseConfigured } from '../supabase/config'
import { insertRow, selectOne } from '../supabase/db'
import { userFromRow, type UserRow } from '../supabase/mappers'
import type { AppUser } from '../types'
import { nowISO, uid } from '../lib/utils'

interface AuthContextValue {
  user: AppUser | null
  loading: boolean
  configured: boolean
  login: (email: string, password: string) => Promise<void>
  registerAdmin: (name: string, email: string, password: string) => Promise<void>
  resetPassword: (email: string) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

async function loadUser(id: string): Promise<AppUser | null> {
  if (!supabase) return null
  const row = await selectOne<UserRow>('users', [{ column: 'id', value: id }])
  return row ? userFromRow(row) : null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }
    let mounted = true
    const apply = async (id: string | undefined) => {
      if (!id) {
        setUser(null)
        setLoading(false)
        return
      }
      const u = await loadUser(id)
      if (mounted) {
        setUser(u)
        setLoading(false)
      }
    }

    supabase.auth.getSession().then(({ data }) => apply(data.session?.user?.id))

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      apply(session?.user?.id)
    })

    return () => {
      mounted = false
      sub.subscription.unsubscribe()
    }
  }, [])

  const refreshUser = useCallback(async () => {
    const { data } = await supabase!.auth.getSession()
    if (data.session?.user?.id) setUser(await loadUser(data.session.user.id))
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error('Supabase is not configured')
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) throw error
  }, [])

  const registerAdmin = useCallback(async (name: string, email: string, password: string) => {
    if (!supabase) throw new Error('Supabase is not configured')
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password })
    if (error) throw error
    if (!data.user) {
      throw new Error(
        'Sign up incomplete. Enable "Confirm email" OFF in Supabase → Authentication → Providers → Email, or confirm the email first.',
      )
    }
    const appUser: AppUser = {
      id: data.user.id,
      role: 'admin',
      fullName: name.trim(),
      email: email.trim(),
      createdAt: nowISO(),
    }
    await insertRow('users', {
      id: data.user.id,
      role: 'admin',
      full_name: name.trim(),
      email: email.trim(),
      created_at: nowISO(),
    })
    void appUser
  }, [])

  const resetPassword = useCallback(async (email: string) => {
    if (!supabase) throw new Error('Supabase is not configured')
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/login`,
    })
    if (error) throw error
  }, [])

  const logout = useCallback(async () => {
    if (!supabase) return
    await supabase.auth.signOut()
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        configured: isSupabaseConfigured(),
        login,
        registerAdmin,
        resetPassword,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

export const fallbackUserId = (role: AppUser['role']) => `${role}_${uid()}_${Date.now()}`
