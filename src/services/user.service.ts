import { supabase } from '../supabase/config'
import { insertRow, selectOne, subscribeRows } from '../supabase/db'
import { userFromRow, userToRow, type UserRow } from '../supabase/mappers'
import type { AppUser, Role } from '../types'
import { nowISO, uid } from '../lib/utils'

export async function getUserDoc(authUid: string): Promise<AppUser | null> {
  const row = await selectOne<UserRow>('users', [{ column: 'id', value: authUid }])
  return row ? userFromRow(row) : null
}

/**
 * Creates a Supabase Auth user and a row in `users`. Used by admins to create
 * employee accounts and by the register flow. Requires "Confirm email" to be
 * OFF in Supabase auth settings so the user can log in immediately.
 */
export async function createAuthUser(
  fullName: string,
  email: string,
  password: string,
  role: Role,
  extra?: Partial<AppUser>,
): Promise<{ uid: string; user: AppUser }> {
  if (!supabase) throw new Error('Supabase is not configured')
  const { data: current } = await supabase.auth.getSession()
  const prevSession = current.session
  const { data, error } = await supabase.auth.signUp({ email: email.trim(), password })
  if (error) throw error
  if (!data.user) {
    throw new Error('Account creation incomplete. Turn OFF "Confirm email" in Supabase → Authentication, or confirm the email first.')
  }
  if (prevSession) {
    await supabase.auth.setSession({
      access_token: prevSession.access_token,
      refresh_token: prevSession.refresh_token,
    })
  }
  const appUser: AppUser = {
    id: data.user.id,
    role,
    fullName: fullName.trim(),
    email: email.trim(),
    ...extra,
    createdAt: nowISO(),
  }
  await insertRow('users', {
    ...userToRow(appUser),
    id: data.user.id,
    created_at: nowISO(),
  })
  return { uid: data.user.id, user: appUser }
}

export function subscribeUsers(onData: (users: AppUser[]) => void): (() => void) | null {
  if (!supabase) return null
  return subscribeRows<UserRow>('users', (rows) => onData(rows.map(userFromRow)))
}

export const fallbackUserId = (role: Role) => `${role}_${uid()}_${Date.now()}`
