import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Clock, Loader2, MapPin, Palette, RotateCcw, Tag, User } from 'lucide-react'
import AppLayout from '../components/AppLayout.jsx'
import { KindBadge } from '../components/ItemCard.jsx'
import { fetchItem, getSavedUser, updateItemStatus } from '../lib/api.js'
import { categoryInfo } from '../lib/constants.js'
import { formatDateTime, timeAgo } from '../lib/format.js'

function Row({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ivory text-brand"><Icon size={18} aria-hidden="true" /></span>
      <div>
        <div className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</div>
        <div className="font-semibold">{children}</div>
      </div>
    </div>
  )
}

export default function ItemDetail() {
  const { id } = useParams()
  const location = useLocation()
  const me = getSavedUser()
  const [item, setItem] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchItem(id).then(setItem).catch((err) => setError(err.message))
  }, [id])

  async function changeStatus(status) {
    setSaving(true)
    setError('')
    try {
      setItem(await updateItemStatus(id, status))
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const isOwner = item && me && item.reporter.member_id === me.member_id
  const isAdmin = me && (me.role === 'security_admin' || me.role === 'super_admin')
  const cat = item ? categoryInfo(item.category) : null

  return (
    <AppLayout>
      <Link to="/items" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-brand underline"><ArrowLeft size={16} aria-hidden="true" /> Back to browse</Link>

      {location.state && location.state.justReported && (
        <div role="status" className="mb-6 flex items-center gap-2 rounded-lg bg-green-50 p-4 font-semibold text-brand">
          <CheckCircle2 size={20} aria-hidden="true" /> Your report has been saved.
        </div>
      )}
      {error && <div role="alert" className="mb-6 rounded-lg bg-red-50 p-4 text-red-800">{error}</div>}
      {!item && !error && <div className="flex items-center gap-2 text-muted"><Loader2 className="animate-spin" size={18} /> Loading...</div>}

      {item && (
        <article className="grid gap-6 overflow-hidden rounded-2xl border border-line bg-white md:grid-cols-2">
          <div className="flex aspect-[4/3] items-center justify-center bg-ivory md:aspect-auto md:min-h-96">
            {item.image_url ? (
              <img src={item.image_url} alt={item.title} className="h-full w-full object-cover" />
            ) : (
              <cat.icon size={80} className="text-brand-light/40" aria-hidden="true" />
            )}
          </div>
          <div className="flex flex-col gap-5 p-5 md:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <KindBadge kind={item.kind} />
              <span className="rounded-full bg-ivory px-3 py-1 text-xs font-bold capitalize text-ink">{item.status}</span>
            </div>
            <h1 className="font-serif text-3xl font-bold leading-tight">{item.title}</h1>
            {item.description && <p className="leading-relaxed text-muted">{item.description}</p>}

            <div className="flex flex-col gap-4">
              <Row icon={Tag} label="Category">{cat.label}</Row>
              {item.color && <Row icon={Palette} label="Color">{item.color}</Row>}
              {(item.location || item.location_text) && (
                <Row icon={MapPin} label={item.kind === 'lost' ? 'Lost at' : 'Found at'}>
                  {item.location ? item.location.name : ''}
                  {item.location && item.location_text ? ', ' : ''}
                  {item.location_text}
                </Row>
              )}
              <Row icon={Clock} label="When">{formatDateTime(item.event_time || item.created_at)} <span className="font-normal text-muted">({timeAgo(item.event_time || item.created_at)})</span></Row>
              <Row icon={User} label="Reported by">{item.reporter.full_name}</Row>
            </div>

            {(isOwner || isAdmin) && (
              <div className="mt-auto border-t border-line pt-5">
                {item.status === 'open' ? (
                  <button onClick={() => changeStatus('returned')} disabled={saving} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand font-semibold text-white hover:bg-brand-light disabled:opacity-60">
                    {saving ? <Loader2 className="animate-spin" size={18} aria-hidden="true" /> : <CheckCircle2 size={18} aria-hidden="true" />}
                    {item.kind === 'lost' ? 'I got my item back' : 'This item was returned to its owner'}
                  </button>
                ) : (
                  <button onClick={() => changeStatus('open')} disabled={saving} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-brand font-semibold text-brand hover:bg-green-50 disabled:opacity-60">
                    <RotateCcw size={18} aria-hidden="true" /> Reopen this report
                  </button>
                )}
              </div>
            )}
          </div>
        </article>
      )}
    </AppLayout>
  )
}