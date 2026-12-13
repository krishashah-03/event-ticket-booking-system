import { isEventPassed } from '../../utils/bookings'
import Badge from '../Badge'

export default function StatusChip({ booking }) {
  const cancelled = booking.status === 'cancelled'

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <Badge tone={cancelled ? 'muted' : 'green'}>{cancelled ? 'Cancelled' : 'Confirmed'}</Badge>
      {isEventPassed(booking) && <Badge tone="amber">Event passed</Badge>}
    </span>
  )
}
