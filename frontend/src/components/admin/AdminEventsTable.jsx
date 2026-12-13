import { formatEventDate, formatPrice } from '../../utils/format'
import CategoryBadge from '../events/CategoryBadge'
import EventActions from './EventActions'

const HEADINGS = ['Code', 'Name', 'Category', 'Venue', 'Date & time', 'Price', 'Seats', 'Actions']

export default function AdminEventsTable({ events, ...actions }) {
  return (
    <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            {HEADINGS.map((heading) => (
              <th key={heading} scope="col" className="px-4 py-3 font-medium">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {events.map((event) => (
            <tr key={event.id}>
              <td className="px-4 py-3 font-mono text-xs text-slate-700">{event.event_code}</td>
              <td className="px-4 py-3 font-medium text-slate-900">{event.name}</td>
              <td className="px-4 py-3">
                <CategoryBadge category={event.category} />
              </td>
              <td className="px-4 py-3 text-slate-700">{event.venue}</td>
              <td className="px-4 py-3 text-slate-700">{formatEventDate(event.event_date_time)}</td>
              <td className="px-4 py-3 text-slate-900">{formatPrice(event.ticket_price)}</td>
              <td className="px-4 py-3 text-slate-900">{event.available_seats}</td>
              <td className="px-4 py-3">
                <EventActions event={event} {...actions} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
