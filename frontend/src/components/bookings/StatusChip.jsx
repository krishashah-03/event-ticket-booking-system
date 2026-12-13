import { isEventPassed } from '../../utils/bookings'

export default function StatusChip({ booking }) {
  const cancelled = booking.status === 'cancelled'

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span
        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
          cancelled ? 'bg-slate-200 text-slate-600' : 'bg-green-100 text-green-700'
        }`}
      >
        {cancelled ? 'Cancelled' : 'Confirmed'}
      </span>
      {isEventPassed(booking) && (
        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-700">Event passed</span>
      )}
    </span>
  )
}
