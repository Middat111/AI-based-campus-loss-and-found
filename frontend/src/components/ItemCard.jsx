import { Link } from 'react-router-dom'
import { Clock, MapPin } from 'lucide-react'
import { categoryInfo } from '../lib/constants.js'
import { timeAgo } from '../lib/format.js'

export function KindBadge({ kind }) {
  const lost = kind === 'lost'
  return (
    <span className={'rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ' + (lost ? 'bg-red-100 text-red-800' : 'bg-green-100 text-brand')}>
      {lost ? 'Lost' : 'Found'}
    </span>
  )
}

export default function ItemCard({ item }) {
  const Icon = categoryInfo(item.category).icon
  const place = item.location ? item.location.name : item.location_text
  return (
    <Link to={`/items/${item.id}`} className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/3] bg-ivory">
        {item.image_url ? (
          <img src={item.image_url} alt={item.title} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-brand-light/50">
            <Icon size={56} aria-hidden="true" />
          </div>
        )}
        <div className="absolute left-3 top-3"><KindBadge kind={item.kind} /></div>
        {item.status !== 'open' && (
          <div className="absolute right-3 top-3 rounded-full bg-ink/80 px-3 py-1 text-xs font-bold capitalize text-white">{item.status}</div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-serif text-lg font-bold leading-snug group-hover:text-brand">{item.title}</h3>
        <div className="mt-auto flex flex-col gap-1 text-sm text-muted">
          {place && (
            <span className="flex items-center gap-1.5"><MapPin size={15} aria-hidden="true" />{place}</span>
          )}
          <span className="flex items-center gap-1.5"><Clock size={15} aria-hidden="true" />{timeAgo(item.event_time || item.created_at)}</span>
        </div>
      </div>
    </Link>
  )
}