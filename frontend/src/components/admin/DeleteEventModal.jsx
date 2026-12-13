import { useState } from 'react'
import Modal from '../Modal'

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
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50"
        >
          Keep event
        </button>
        <button
          type="button"
          onClick={confirm}
          disabled={loading}
          aria-busy={loading}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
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
