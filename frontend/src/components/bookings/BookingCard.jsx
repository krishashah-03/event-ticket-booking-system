import { isFaded } from '../../utils/bookings'
import { formatBookedAt, formatEventDate, formatPrice } from '../../utils/format'
import CategoryBadge from '../events/CategoryBadge'
import CancelButton from './CancelButton'
import StatusChip from './StatusChip'

function Stat({ label, testId, children }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd data-testid={testId} className="font-medium text-slate-900">
        {children}
      </dd>
    </div>
  )
}

// Mobile layout: one stacked card per booking.
export default function BookingCard({ booking, cancelling, onCancel }) {
  const { event } = booking

  return (
    <article
      className={`rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 ${isFaded(booking) ? 'opacity-60' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <CategoryBadge category={event.category} />
        <StatusChip booking={booking} />
      </div>
      <h2 className="mt-3 text-lg font-semibold text-slate-900">{event.name}</h2>
      <p className="mt-1 text-sm text-slate-600">{event.venue}</p>
      <p className="text-sm text-slate-600">{formatEventDate(event.event_date_time)}</p>

      <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
        <Stat label="Tickets" testId="booking-tickets">
          {booking.quantity}
        </Stat>
        <Stat label="Per ticket" testId="booking-price">
          {formatPrice(event.ticket_price)}
        </Stat>
        <Stat label="Total paid" testId="booking-total">
          {formatPrice(booking.total_price)}
        </Stat>
      </dl>

      <p className="mt-4 text-xs text-slate-500">Booked {formatBookedAt(booking.created_at)}</p>

      {booking.cancellable && (
        <div className="mt-4">
          <CancelButton booking={booking} cancelling={cancelling} onCancel={onCancel} />
        </div>
      )}
    </article>
  )
}
