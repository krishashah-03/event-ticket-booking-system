import { Link } from 'react-router-dom'
import { formatPrice } from '../../utils/format'

export default function BookingSuccessToast({ eventName, tickets, total }) {
  return (
    <span className="text-sm">
      Booked {tickets} {tickets === 1 ? 'ticket' : 'tickets'} for {eventName}. Total paid: <strong>{formatPrice(total)}</strong>.{' '}
      <Link to="/bookings" className="rounded font-medium text-indigo-600 underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
        View My Bookings
      </Link>
    </span>
  )
}
