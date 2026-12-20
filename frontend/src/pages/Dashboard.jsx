import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BadgeCheck, Loader2, LogOut, MapPinned } from 'lucide-react'
import { clearSession, fetchMe } from '../lib/api.js'

// Temporary home page after login. The real dashboard comes in Week 4.
export default function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [error, setError] = useState('')

  function logout() {
    clearSession()
    navigate('/login', { replace: true })
  }

  useEffect(() => {
    fetchMe()
      .then(setUser)
      .catch((err) => {
        if (err.status === 401 || err.status === 403) {
          clearSession()
          navigate('/login', { replace: true })
        } else {
          setError(err.message)
        }
      })
  }, [navigate])

  return (
    <div className="min-h-screen bg-ivory font-sans text-ink">
      <header className="flex items-center justify-between bg-brand px-4 py-4 text-white md:px-10">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold text-brand">
            <MapPinned size={20} aria-hidden="true" />
          </span>
          <span className="font-serif text-lg font-semibold md:text-xl">Campus Lost &amp; Found</span>
        </div>
        <button onClick={logout} className="flex h-10 items-center gap-2 rounded-lg border border-green-700 px-3 text-sm font-semibold hover:bg-brand-light">
          <LogOut size={16} aria-hidden="true" />
          <span>Log out</span>
        </button>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 md:py-12">
        {error && <div role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">{error}</div>}
        {!user && !error && (
          <div className="flex items-center gap-2 text-muted"><Loader2 className="animate-spin" size={18} /> Loading...</div>
        )}
        {user && (
          <div className="rounded-2xl border border-line bg-white p-6 md:p-10">
            <div className="flex items-center gap-2 text-sm font-semibold text-brand">
              <BadgeCheck size={18} aria-hidden="true" /> Signed in
            </div>
            <h1 className="mt-3 font-serif text-3xl font-bold md:text-4xl">Welcome, {user.full_name}</h1>
            <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-lg bg-ivory p-4"><dt className="text-xs uppercase tracking-wide text-muted">Roll number</dt><dd className="mt-1 font-semibold">{user.member_id}</dd></div>
              <div className="rounded-lg bg-ivory p-4"><dt className="text-xs uppercase tracking-wide text-muted">Role</dt><dd className="mt-1 font-semibold">{user.role}</dd></div>
              <div className="rounded-lg bg-ivory p-4"><dt className="text-xs uppercase tracking-wide text-muted">Status</dt><dd className="mt-1 font-semibold">{user.status}</dd></div>
            </dl>
            <p className="mt-6 text-muted">Reporting lost and found items comes next week.</p>
          </div>
        )}
      </main>
    </div>
  )
}