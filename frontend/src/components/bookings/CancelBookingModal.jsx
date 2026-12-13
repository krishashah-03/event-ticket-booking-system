import Modal from '../Modal'
import { buttonClasses } from '../../utils/styles'

export default function CancelBookingModal({ booking, onConfirm, onClose }) {
  const tickets = booking?.quantity ?? 0

  return (
    <Modal open={Boolean(booking)} title="Cancel this booking?" onClose={onClose}>
      {booking && (
        <>
          <p className="text-sm text-slate-600">
            <span className="font-medium text-slate-900">{booking.event.name}</span>
            <br />
            {tickets} {tickets === 1 ? 'ticket' : 'tickets'} will be returned.
          </p>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className={buttonClasses('secondary')}
            >
              Keep booking
            </button>
            <button
              type="button"
              onClick={() => onConfirm(booking)}
              className={buttonClasses('danger')}
            >
              Cancel booking
            </button>
          </div>
        </>
      )}
    </Modal>
  )
}
