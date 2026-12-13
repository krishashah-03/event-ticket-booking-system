import { formatEventDate, formatPrice } from '../../utils/format'
import Modal from '../Modal'
import { buttonClasses } from '../../utils/styles'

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
          className={buttonClasses('secondary')}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          aria-busy={loading}
          className={buttonClasses('primary')}
        >
          {loading ? 'Booking…' : 'Confirm booking'}
        </button>
      </div>
    </Modal>
  )
}
