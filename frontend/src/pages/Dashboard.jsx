import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, HandHeart, Loader2, PackageSearch, SearchX } from 'lucide-react'
import AppLayout from '../components/AppLayout.jsx'
import ItemCard from '../components/ItemCard.jsx'
import { clearSession, fetchItems, fetchMe, saveSession, getToken } from '../lib/api.js'

export default function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchMe()
      .then((me) => {
        setUser(me)
        saveSession(getToken(), { member_id: me.member_id, full_name: me.full_name, role: me.role })
      })
      .catch((err) => {
        if (err.status === 401 || err.status === 403) {
          clearSession()
          navigate('/login', { replace: true })
        } else {
          setError(err.message)
        }
      })
    fetchItems({ limit: 4 })
      .then(setItems)
      .catch((err) => setError(err.message))
  }, [navigate])

  return (
    <AppLayout>
      {error && <div role="alert" className="mb-6 rounded-lg bg-red-50 p-4 text-red-800">{error}</div>}

      <section className="rounded-2xl bg-brand p-6 text-white md:p-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-gold">Welcome</p>
        <h1 className="mt-2 font-serif text-3xl font-bold md:text-4xl">
          {user ? `Hello, ${user.full_name.split(' ')[0]}` : 'Hello'}
        </h1>
        <p className="mt-2 max-w-xl text-green-100">What would you like to do today?</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Link to="/report?kind=lost" className="flex items-center gap-4 rounded-xl bg-white p-5 text-ink transition-shadow hover:shadow-lg">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-800"><PackageSearch size={24} aria-hidden="true" /></span>
            <span className="flex-1">
              <span className="block font-serif text-xl font-bold">I lost something</span>
              <span className="block text-sm text-muted">Describe it and add a photo</span>
            </span>
            <ArrowRight size={20} className="text-muted" aria-hidden="true" />
          </Link>
          <Link to="/report?kind=found" className="flex items-center gap-4 rounded-xl bg-white p-5 text-ink transition-shadow hover:shadow-lg">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-100 text-brand"><HandHeart size={24} aria-hidden="true" /></span>
            <span className="flex-1">
              <span className="block font-serif text-xl font-bold">I found something</span>
              <span className="block text-sm text-muted">Help it reach its owner</span>
            </span>
            <ArrowRight size={20} className="text-muted" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="mt-10">
        <div className="flex items-end justify-between">
          <h2 className="font-serif text-2xl font-bold">Recent reports</h2>
          <Link to="/items" className="flex items-center gap-1 text-sm font-semibold text-brand underline">View all <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        {!items && !error && <div className="mt-6 flex items-center gap-2 text-muted"><Loader2 className="animate-spin" size={18} /> Loading...</div>}
        {items && items.length === 0 && (
          <div className="mt-6 flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line bg-white p-10 text-center text-muted">
            <SearchX size={36} aria-hidden="true" />
            <p>No reports yet. Be the first to report an item.</p>
          </div>
        )}
        {items && items.length > 0 && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((it) => <ItemCard key={it.id} item={it} />)}
          </div>
        )}
      </section>
    </AppLayout>
  )
}