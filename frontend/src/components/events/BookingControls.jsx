import { useState } from 'react'
import toast from 'react-hot-toast'
import { bookEvent } from '../../api/bookings'
import { getErrorMessages } from '../../utils/errors'
import { hasEventStarted } from '../../utils/format'
import BookingModal from './BookingModal'
import BookingSuccessToast from './BookingSuccessToast'
import QuantityPicker from './QuantityPicker'

const noop = () => {}

// Quantity picker + Book button + confirmation modal for one event card.
export default function BookingControls({ event, onBooked = noop, onBookingFailed = noop }) {
  const [quantity, setQuantity] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const disabledReason =
    event.available_seats === 0 ? 'Sold out' : hasEventStarted(event.event_date_time) ? 'Event started' : null
  // Seats can change under us (e.g. after a refresh), so keep the choice within what is left.
  const tickets = Math.max(1, Math.min(quantity, event.available_seats))

  const confirm = async () => {
    if (submitting) return
    setSubmitting(true)

    try {
      await bookEvent(event.id, tickets)
      const total = Number(event.ticket_price) * tickets
      toast.success(<BookingSuccessToast eventName={event.name} tickets={tickets} total={total} />, { duration: 6000 })
      setModalOpen(false)
      setQuantity(1)
      setSubmitting(false)
      onBooked(event.id, tickets)
    } catch (error) {
      toast.error(getErrorMessages(error).join(' '))
      setModalOpen(false)
      setSubmitting(false)
      onBookingFailed()
    }
  }

  return (
    <div className="flex items-center justify-between gap-3">
      <QuantityPicker value={tickets} max={event.available_seats} onChange={setQuantity} disabled={Boolean(disabledReason)} />

      <span title={disabledReason ?? undefined} className="flex-1">
        <button
          type="button"
          disabled={Boolean(disabledReason)}
          title={disabledReason ?? undefined}
          onClick={() => setModalOpen(true)}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
        >
          {disabledReason ?? 'Book'}
        </button>
      </span>

      <BookingModal
        open={modalOpen}
        event={event}
        tickets={tickets}
        loading={submitting}
        onConfirm={confirm}
        onCancel={() => setModalOpen(false)}
      />
    </div>
  )
}
