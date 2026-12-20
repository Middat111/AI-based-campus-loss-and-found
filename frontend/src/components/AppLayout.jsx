import { NavLink, useNavigate } from 'react-router-dom'
import { Home, ListChecks, LogOut, MapPinned, PlusCircle, Search } from 'lucide-react'
import { clearSession, getSavedUser } from '../lib/api.js'

const links = [
  { to: '/dashboard', label: 'Home', icon: Home },
  { to: '/items', label: 'Browse', icon: Search },
  { to: '/report', label: 'Report', icon: PlusCircle },
  { to: '/my-items', label: 'My reports', icon: ListChecks },
]

// Page frame for every page after login: top bar (all screens) + bottom tabs (phones)
export default function AppLayout({ children }) {
  const navigate = useNavigate()
  const user = getSavedUser()

  function logout() {
    clearSession()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-ivory pb-20 font-sans text-ink md:pb-0">
      <header className="sticky top-0 z-20 bg-brand text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
          <NavLink to="/dashboard" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold text-brand">
              <MapPinned size={20} aria-hidden="true" />
            </span>
            <span className="font-serif text-lg font-semibold md:text-xl">Campus Lost &amp; Found</span>
          </NavLink>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ' +
                  (isActive ? 'bg-brand-light text-gold' : 'text-green-100 hover:bg-brand-light')
                }
              >
                <Icon size={18} aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {user && <span className="hidden max-w-40 truncate text-sm text-green-100 lg:block">{user.full_name}</span>}
            <button
              onClick={logout}
              aria-label="Log out"
              className="flex h-10 items-center gap-2 rounded-lg border border-green-700 px-3 text-sm font-semibold hover:bg-brand-light"
            >
              <LogOut size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-10">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-line bg-white md:hidden" aria-label="Main">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              'flex flex-col items-center gap-1 py-2.5 text-xs font-semibold ' + (isActive ? 'text-brand' : 'text-muted')
            }
          >
            <Icon size={22} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}