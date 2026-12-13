import { formatEventDate, formatPrice } from '../../utils/format'
import Modal from '../Modal'

function Row({ label, children, testId, strong }) {
  return (
    <div className="flex justify-between gap-4 py-1.5">
      <dt className="text-slate-500">{label}</dt>
      <dd data-testid={testId} className={`text-right ${strong ? 'font-semibold text-slate-900' : 'text-slate-800'}`}>
        {children}
      </dd>
    </div>
  )
}

export default function BookingModal({ open, event, tickets, loading, onConfirm, onCancel }) {
  const price = Number(event.ticket_price)

  return (
    <Modal open={open} title="Confirm booking" onClose={onCancel} dismissible={!loading}>
      <dl className="divide-y divide-slate-100 text-sm">
        <Row label="Event">{event.name}</Row>
        <Row label="Date">{formatEventDate(event.event_date_time)}</Row>
        <Row label="Venue">{event.venue}</Row>
        <Row label="Tickets" testId="modal-tickets">
          {tickets}
        </Row>
        <Row label="Price per ticket" testId="modal-price">
          {formatPrice(price)}
        </Row>
        <Row label="Total" testId="modal-total" strong>
          {formatPrice(price * tickets)}
        </Row>
      </dl>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          aria-busy={loading}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Booking…' : 'Confirm booking'}
        </button>
      </div>
    </Modal>
  )
}
