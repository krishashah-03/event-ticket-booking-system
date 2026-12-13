export default function CancelButton({ booking, cancelling, onCancel }) {
  if (!booking.cancellable) return null

  return (
    <button
      type="button"
      onClick={() => onCancel(booking)}
      disabled={cancelling}
      aria-busy={cancelling}
      className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {cancelling ? 'Cancelling…' : 'Cancel booking'}
    </button>
  )
}
