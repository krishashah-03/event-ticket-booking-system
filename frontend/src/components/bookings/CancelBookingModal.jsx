import Modal from '../Modal'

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
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Keep booking
            </button>
            <button
              type="button"
              onClick={() => onConfirm(booking)}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
            >
              Cancel booking
            </button>
          </div>
        </>
      )}
    </Modal>
  )
}
