import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, Menu, User } from 'lucide-react'
import { cn } from '../../lib/utils'
import { titleForPath } from '../../lib/navigation'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { NotificationBell } from './NotificationBell'
import { Avatar } from '../ui'

interface HeaderProps {
  onMenuClick: () => void
}

export function Header({ onMenuClick }: HeaderProps) {
  const { user, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => setMenuOpen(false), [location.pathname])

  const handleLogout = async () => {
    try {
      await logout()
      showToast('Logged out successfully')
      navigate('/login')
    } catch {
      showToast('Failed to logout', 'error')
    }
  }

  const base = user?.role === 'admin' ? '/admin' : '/employee'

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur sm:px-6">
      <button
        onClick={onMenuClick}
        className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>
      <h1 className="text-lg font-bold text-slate-900 sm:text-xl">{titleForPath(location.pathname)}</h1>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        {user && <NotificationBell userId={user.id} />}

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1.5 pl-1.5 pr-2.5 shadow-sm transition hover:bg-slate-50"
          >
            <Avatar name={user?.fullName} photo={user?.profilePhoto} size="sm" />
            <span className="hidden max-w-[120px] truncate text-sm font-semibold text-slate-700 sm:block">
              {user?.fullName?.split(' ')[0]}
            </span>
          </button>

          {menuOpen && (
            <div className="animate-fade-in absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="truncate text-sm font-bold text-slate-900">{user?.fullName}</p>
                <p className="truncate text-xs text-slate-500">{user?.email}</p>
                <span className="mt-1.5 inline-flex rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-indigo-700">
                  {user?.role}
                </span>
              </div>
              <Link
                to={`${base}/profile`}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <User className="h-4 w-4 text-slate-400" /> Profile
              </Link>
              <button
                onClick={handleLogout}
                className={cn(
                  'flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50',
                )}
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
