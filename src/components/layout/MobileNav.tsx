import { NavLink } from 'react-router-dom'
import { cn } from '../../lib/utils'
import { navForRole } from '../../lib/navigation'
import type { Role } from '../../types'

export function MobileNav({ role }: { role: Role }) {
  const items = navForRole(role).slice(0, 5)
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur lg:hidden">
      <div className="mx-auto grid max-w-md grid-cols-5">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition-colors',
                isActive ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600',
              )
            }
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
