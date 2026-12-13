import { Link } from 'react-router-dom'
import { formatPrice } from '../../utils/format'

export default function BookingSuccessToast({ eventName, tickets, total }) {
  return (
    <span className="text-sm">
      Booked {tickets} {tickets === 1 ? 'ticket' : 'tickets'} for {eventName}. Total paid: <strong>{formatPrice(total)}</strong>.{' '}
      <Link to="/bookings" className="font-medium text-indigo-600 underline">
        View My Bookings
      </Link>
    </span>
  )
}
