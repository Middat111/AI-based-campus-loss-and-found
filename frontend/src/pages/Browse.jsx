import { useCallback, useEffect, useState } from 'react'
import { Loader2, Search, SearchX } from 'lucide-react'
import AppLayout from '../components/AppLayout.jsx'
import ItemCard from '../components/ItemCard.jsx'
import { fetchItems, fetchMyItems } from '../lib/api.js'
import { CATEGORIES } from '../lib/constants.js'

const PAGE = 20

// Browse all open reports, or (mine = true) the reports made by the signed-in user.
export default function Browse({ mine = false }) {
  const [kind, setKind] = useState('')
  const [category, setCategory] = useState('')
  const [search, setSearch] = useState('')
  const [q, setQ] = useState('')
  const [items, setItems] = useState(null)
  const [more, setMore] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')

  // wait until the user stops typing before searching
  useEffect(() => {
    const t = setTimeout(() => setQ(search.trim()), 350)
    return () => clearTimeout(t)
  }, [search])

  const load = useCallback(async () => {
    setError('')
    setItems(null)
    try {
      if (mine) {
        const all = await fetchMyItems()
        const text = q.toLowerCase()
        setItems(
          all.filter(
            (it) =>
              (!kind || it.kind === kind) &&
              (!category || it.category === category) &&
              (!text || it.title.toLowerCase().includes(text) || (it.description || '').toLowerCase().includes(text)),
          ),
        )
        setMore(false)
      } else {
        const rows = await fetchItems({ kind, category, q, limit: PAGE })
        setItems(rows)
        setMore(rows.length === PAGE)
      }
    } catch (err) {
      setError(err.message)
      setItems([])
    }
  }, [mine, kind, category, q])

  useEffect(() => {
    load()
  }, [load])

  async function loadMore() {
    setLoadingMore(true)
    try {
      const rows = await fetchItems({ kind, category, q, limit: PAGE, offset: items.length })
      setItems([...items, ...rows])
      setMore(rows.length === PAGE)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoadingMore(false)
    }
  }

  const tabs = [
    { value: '', label: 'All' },
    { value: 'lost', label: 'Lost' },
    { value: 'found', label: 'Found' },
  ]

  return (
    <AppLayout>
      <h1 className="font-serif text-3xl font-bold">{mine ? 'My reports' : 'Browse reports'}</h1>
      <p className="mt-2 text-muted">{mine ? 'Everything you have reported, including returned items.' : 'Search lost and found items across the campus.'}</p>

      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-white p-1 ring-1 ring-line lg:w-72" role="tablist" aria-label="Filter by type">
          {tabs.map((t) => (
            <button key={t.value} role="tab" aria-selected={kind === t.value} onClick={() => setKind(t.value)}
              className={'h-10 rounded-lg text-sm font-semibold transition-colors ' + (kind === t.value ? 'bg-brand text-white' : 'text-muted hover:bg-ivory')}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="relative flex-1">
          <Search size={20} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or description" aria-label="Search"
            className="h-12 w-full rounded-lg border border-gray-400 bg-white pl-11 pr-4 text-base outline-none focus:ring-2 focus:ring-gold" />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category"
          className="h-12 rounded-lg border border-gray-400 bg-white px-3 text-base outline-none focus:ring-2 focus:ring-gold lg:w-56">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </div>

      {error && <div role="alert" className="mt-6 rounded-lg bg-red-50 p-4 text-red-800">{error}</div>}
      {!items && <div className="mt-8 flex items-center gap-2 text-muted"><Loader2 className="animate-spin" size={18} /> Loading...</div>}

      {items && items.length === 0 && !error && (
        <div className="mt-8 flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line bg-white p-10 text-center text-muted">
          <SearchX size={36} aria-hidden="true" />
          <p className="font-semibold">Nothing found</p>
          <p className="text-sm">Try a different word or remove a filter.</p>
        </div>
      )}

      {items && items.length > 0 && (
        <>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((it) => <ItemCard key={it.id} item={it} />)}
          </div>
          {more && (
            <div className="mt-8 flex justify-center">
              <button onClick={loadMore} disabled={loadingMore} className="flex h-12 items-center gap-2 rounded-lg border border-brand px-6 font-semibold text-brand hover:bg-green-50 disabled:opacity-60">
                {loadingMore && <Loader2 className="animate-spin" size={18} aria-hidden="true" />} Load more
              </button>
            </div>
          )}
        </>
      )}
    </AppLayout>
  )
}