import { isFaded } from '../../utils/bookings'
import { formatBookedAt, formatEventDate, formatPrice } from '../../utils/format'
import CategoryBadge from '../events/CategoryBadge'
import CancelButton from './CancelButton'
import StatusChip from './StatusChip'

const HEADINGS = ['Event', 'Date', 'Tickets', 'Per ticket', 'Total paid', 'Booked', 'Status', '']

// Desktop layout: a clean table.
export default function BookingsTable({ bookings, cancellingId, onCancel }) {
  return (
    <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            {HEADINGS.map((heading, index) => (
              <th key={index} scope="col" className="px-4 py-3 font-medium">
                {heading || <span className="sr-only">Actions</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {bookings.map((booking) => (
            <tr key={booking.id} className={isFaded(booking) ? 'opacity-60' : ''}>
              <td className="px-4 py-3">
                <div className="font-medium text-slate-900">{booking.event.name}</div>
                <div className="mt-1 flex items-center gap-2 text-slate-600">
                  <CategoryBadge category={booking.event.category} />
                  <span>{booking.event.venue}</span>
                </div>
              </td>
              <td className="px-4 py-3 text-slate-700">{formatEventDate(booking.event.event_date_time)}</td>
              <td className="px-4 py-3 text-slate-900">{booking.quantity}</td>
              <td className="px-4 py-3 text-slate-700">{formatPrice(booking.event.ticket_price)}</td>
              <td className="px-4 py-3 font-medium text-slate-900">{formatPrice(booking.total_price)}</td>
              <td className="px-4 py-3 text-slate-600">{formatBookedAt(booking.created_at)}</td>
              <td className="px-4 py-3">
                <StatusChip booking={booking} />
              </td>
              <td className="px-4 py-3 text-right">
                <CancelButton booking={booking} cancelling={cancellingId === booking.id} onCancel={onCancel} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
