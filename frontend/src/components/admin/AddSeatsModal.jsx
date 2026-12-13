import { useState } from 'react'
import { getErrorMessages } from '../../utils/errors'
import FormField from '../FormField'
import Modal from '../Modal'

function Body({ event, onSubmit, onClose }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return

    if (!/^[1-9]\d*$/.test(value.trim())) {
      setError('Enter a whole number of at least 1')
      return
    }

    setError('')
    setSubmitting(true)
    try {
      await onSubmit(event, Number(value))
    } catch (err) {
      setError(getErrorMessages(err).join(' '))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <p className="mb-4 text-sm text-slate-600">
        {event.name} currently has <span className="font-medium text-slate-900">{event.available_seats}</span> seats available.
      </p>
      <FormField
        id="seats-to-add"
        label="Seats to add"
        type="number"
        min={1}
        step={1}
        inputMode="numeric"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        error={error}
      />
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          aria-busy={submitting}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Adding…' : 'Add seats'}
        </button>
      </div>
    </form>
  )
}

// `onSubmit(event, seats)` returns a promise; a rejection is shown inside the modal.
export default function AddSeatsModal({ event, onSubmit, onClose }) {
  return (
    <Modal open={Boolean(event)} title="Add seats" onClose={onClose}>
      {event && <Body event={event} onSubmit={onSubmit} onClose={onClose} />}
    </Modal>
  )
}
