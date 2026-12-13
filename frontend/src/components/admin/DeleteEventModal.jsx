import { useState } from 'react'
import Modal from '../Modal'
import { buttonClasses } from '../../utils/styles'

function Body({ event, onConfirm, onClose, loading, setLoading }) {
  const confirm = async () => {
    setLoading(true)
    try {
      await onConfirm(event)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <p className="text-sm text-slate-600">
        Delete <span className="font-medium text-slate-900">{event.name}</span>? This cannot be undone.
      </p>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className={buttonClasses('secondary')}
        >
          Keep event
        </button>
        <button
          type="button"
          onClick={confirm}
          disabled={loading}
          aria-busy={loading}
          className={buttonClasses('danger')}
        >
          {loading ? 'Deleting…' : 'Delete event'}
        </button>
      </div>
    </>
  )
}

// `onConfirm(event)` returns a promise; the modal shows a loading state until it settles.
export default function DeleteEventModal({ event, onConfirm, onClose }) {
  const [loading, setLoading] = useState(false)

  return (
    <Modal open={Boolean(event)} title="Delete event?" onClose={onClose} dismissible={!loading}>
      {event && <Body event={event} onConfirm={onConfirm} onClose={onClose} loading={loading} setLoading={setLoading} />}
    </Modal>
  )
}
