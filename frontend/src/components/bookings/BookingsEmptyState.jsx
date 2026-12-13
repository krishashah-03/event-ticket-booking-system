import { Link } from 'react-router-dom'

export default function BookingsEmptyState({ tab }) {
  const title = { active: 'No active bookings', cancelled: 'No cancelled bookings' }[tab] ?? 'No bookings yet'
  const text =
    tab === 'cancelled' ? 'Bookings you cancel will show up here.' : 'Find something to go to and book your tickets.'

  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
      <p className="text-4xl" aria-hidden="true">
        🎫
      </p>
      <h2 className="mt-3 text-lg font-semibold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-600">{text}</p>
      <Link
        to="/events"
        className="mt-5 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
      >
        Browse events
      </Link>
    </div>
  )
}
