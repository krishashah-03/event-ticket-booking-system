import { formatEventDate, formatPrice } from '../../utils/format'
import CategoryBadge from './CategoryBadge'

const FEW_LEFT_THRESHOLD = 10

function SeatsLeft({ seats }) {
  return <span>{seats === 1 ? '1 seat left' : `${seats} seats left`}</span>
}

export default function EventCard({ event }) {
  const soldOut = event.available_seats === 0
  const fewLeft = !soldOut && event.available_seats <= FEW_LEFT_THRESHOLD

  return (
    <article className="flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CategoryBadge category={event.category} />
        {soldOut && (
          <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">Sold out</span>
        )}
        {fewLeft && (
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-700">Few left</span>
        )}
      </div>

      <h2 className="mt-3 text-lg font-semibold text-slate-900">{event.name}</h2>
      <p className="mt-1 text-sm text-slate-600">{event.venue}</p>
      <p className="mt-1 text-sm text-slate-600">{formatEventDate(event.event_date_time)}</p>

      <div className="mt-4 flex items-end justify-between">
        <p className="text-xl font-bold text-indigo-600">{formatPrice(event.ticket_price)}</p>
        <p className="text-sm text-slate-500">
          <SeatsLeft seats={event.available_seats} />
        </p>
      </div>

      {/* The Book button goes in this spot in the next step. */}
      <div
        data-testid="book-slot"
        className="mt-4 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-center text-xs text-slate-400"
      >
        Book button goes here
      </div>
    </article>
  )
}
