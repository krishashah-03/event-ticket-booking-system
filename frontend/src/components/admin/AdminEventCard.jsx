import { formatEventDate, formatPrice } from '../../utils/format'
import CategoryBadge from '../events/CategoryBadge'
import EventActions from './EventActions'

// Mobile layout: one stacked card per event.
export default function AdminEventCard({ event, ...actions }) {
  return (
    <article className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="flex items-center justify-between gap-3">
        <CategoryBadge category={event.category} />
        <span className="font-mono text-xs text-slate-500">{event.event_code}</span>
      </div>
      <h2 className="mt-3 text-lg font-semibold text-slate-900">{event.name}</h2>
      <p className="mt-1 text-sm text-slate-600">{event.venue}</p>
      <p className="text-sm text-slate-600">{formatEventDate(event.event_date_time)}</p>
      <p className="mt-3 text-sm text-slate-700">
        <span className="font-medium text-slate-900">{formatPrice(event.ticket_price)}</span> · {event.available_seats} seats available
      </p>
      <div className="mt-4">
        <EventActions event={event} {...actions} />
      </div>
    </article>
  )
}
