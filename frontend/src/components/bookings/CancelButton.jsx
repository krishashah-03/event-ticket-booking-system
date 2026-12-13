import { buttonClasses } from '../../utils/styles'

export default function CancelButton({ booking, cancelling, onCancel }) {
  if (!booking.cancellable) return null

  return (
    <button
      type="button"
      onClick={() => onCancel(booking)}
      disabled={cancelling}
      aria-busy={cancelling}
      className={buttonClasses('dangerOutline', { size: 'sm' })}
    >
      {cancelling ? 'Cancelling…' : 'Cancel booking'}
    </button>
  )
}
