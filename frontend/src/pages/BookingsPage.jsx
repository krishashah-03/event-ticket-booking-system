import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { cancelBooking, getMyBookings } from '../api/bookings'
import BookingCard from '../components/bookings/BookingCard'
import BookingSkeleton from '../components/bookings/BookingSkeleton'
import BookingsEmptyState from '../components/bookings/BookingsEmptyState'
import BookingsSummary from '../components/bookings/BookingsSummary'
import BookingsTable from '../components/bookings/BookingsTable'
import BookingTabs from '../components/bookings/BookingTabs'
import CancelBookingModal from '../components/bookings/CancelBookingModal'
import PageShell from '../components/PageShell'
import useMediaQuery from '../hooks/useMediaQuery'
import { filterBookings, summarizeBookings } from '../utils/bookings'
import { getErrorMessages } from '../utils/errors'

export default function BookingsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('all')
  const [pendingCancel, setPendingCancel] = useState(null)
  const [cancellingId, setCancellingId] = useState(null)
  const isDesktop = useMediaQuery('(min-width: 768px)')

  useEffect(() => {
    let cancelled = false

    getMyBookings()
      .then((data) => {
        if (!cancelled) setBookings(Array.isArray(data) ? data : [])
      })
      .catch((error) => {
        if (!cancelled) toast.error(getErrorMessages(error).join(' '))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const confirmCancel = async (booking) => {
    setPendingCancel(null)
    setCancellingId(booking.id)

    try {
      await cancelBooking(booking.id)
      setBookings((current) =>
        current.map((item) => (item.id === booking.id ? { ...item, status: 'cancelled', cancellable: false } : item)),
      )
      toast.success(
        `Booking cancelled. ${booking.quantity} ${booking.quantity === 1 ? 'ticket was' : 'tickets were'} returned.`,
      )
    } catch (error) {
      toast.error(getErrorMessages(error).join(' '))
    } finally {
      setCancellingId(null)
    }
  }

  const visible = filterBookings(bookings, tab)
  const { activeCount, ticketsHeld } = summarizeBookings(bookings)

  const renderList = () => {
    if (loading) {
      return (
        <div className="grid gap-4">
          {[0, 1, 2].map((key) => (
            <BookingSkeleton key={key} />
          ))}
        </div>
      )
    }
    if (visible.length === 0) return <BookingsEmptyState tab={bookings.length === 0 ? 'all' : tab} />
    if (isDesktop) return <BookingsTable bookings={visible} cancellingId={cancellingId} onCancel={setPendingCancel} />

    return (
      <div className="grid gap-4">
        {visible.map((booking) => (
          <BookingCard
            key={booking.id}
            booking={booking}
            cancelling={cancellingId === booking.id}
            onCancel={setPendingCancel}
          />
        ))}
      </div>
    )
  }

  return (
    <PageShell title="My Bookings" subtitle="Your tickets, all in one place.">
      {!loading && bookings.length > 0 && (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <BookingsSummary activeCount={activeCount} ticketsHeld={ticketsHeld} />
          <BookingTabs value={tab} onChange={setTab} />
        </div>
      )}
      {renderList()}
      <CancelBookingModal booking={pendingCancel} onConfirm={confirmCancel} onClose={() => setPendingCancel(null)} />
    </PageShell>
  )
}
