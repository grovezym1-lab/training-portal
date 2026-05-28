import { Outlet, NavLink } from 'react-router-dom'
import { LayoutDashboard, BookOpen, CalendarDays, Settings, LogOut } from 'lucide-react'
import { useAuth } from '../hooks/useAuth.jsx'

export default function Layout() {
  const { profile, signOut } = useAuth()

  const nav = [
    { to: '/', label: 'Overview', icon: LayoutDashboard },
    { to: '/trainings', label: 'Trainings', icon: BookOpen },
    { to: '/calendar', label: 'Calendar', icon: CalendarDays }
  ]
  if (profile?.role === 'admin') {
    nav.push({ to: '/admin', label: 'Admin', icon: Settings })
  }

  return (
    <div className="min-h-screen grid grid-cols-[260px_1fr]">
      <aside className="border-r border-ink/10 bg-paper/50 p-6 flex flex-col">
        <div className="mb-10">
          <div className="font-display text-2xl font-extrabold tracking-tight">
            Training<span className="text-accent">.</span>
          </div>
          <div className="text-xs text-muted mt-1">Portal v0.1</div>
        </div>

        <nav className="flex-1 space-y-1">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive ? 'bg-ink text-paper' : 'text-ink/70 hover:bg-ink/5'
                }`
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-ink/10 pt-4 mt-4">
          <div className="text-sm font-medium">{profile?.full_name || 'User'}</div>
          <div className="text-xs text-muted capitalize mb-3">{profile?.role}</div>
          <button onClick={signOut} className="text-xs flex items-center gap-1.5 text-muted hover:text-accent">
            <LogOut size={12} /> Sign out
          </button>
        </div>
      </aside>

      <main className="p-10 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
