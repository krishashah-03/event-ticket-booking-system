import { useState } from 'react'
import { getErrorMessages } from '../../utils/errors'
import {
  CATEGORIES,
  EMPTY_EVENT_FORM,
  toEventPayload,
  toFormValues,
  validateEventForm,
} from '../../utils/eventForm'
import FormField from '../FormField'

// Reusable create/edit form. `onSubmit(payload)` returns a promise; a rejection is shown inside the form.
export default function EventForm({ event, onSubmit, onCancel }) {
  const editing = Boolean(event)
  const [values, setValues] = useState(editing ? toFormValues(event) : EMPTY_EVENT_FORM)
  const [errors, setErrors] = useState({})
  const [serverErrors, setServerErrors] = useState([])
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => setValues((current) => ({ ...current, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return

    const found = validateEventForm(values, { creating: !editing })
    setErrors(found)
    setServerErrors([])
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      await onSubmit(toEventPayload(values))
    } catch (error) {
      setServerErrors(getErrorMessages(error))
    } finally {
      setSubmitting(false)
    }
  }

  const field = (name, id, label, props = {}) => (
    <FormField id={id} name={name} label={label} value={values[name]} onChange={handleChange} error={errors[name]} {...props} />
  )

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {serverErrors.length > 0 && (
        <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200">
          <ul className="list-inside list-disc">
            {serverErrors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {field('event_code', 'event-code', 'Event code')}
        {field('name', 'event-name', 'Name')}
        {field('venue', 'event-venue', 'Venue')}
        <div>
          <label htmlFor="event-category" className="block text-sm font-medium text-slate-700">
            Category
          </label>
          <select
            id="event-category"
            name="category"
            value={values.category}
            onChange={handleChange}
            aria-invalid={Boolean(errors.category)}
            className={`mt-1 block w-full rounded-lg border bg-white px-3 py-2 text-slate-900 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              errors.category ? 'border-red-400' : 'border-slate-300'
            }`}
          >
            <option value="">Select a category</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
        </div>
        {field('event_date_time', 'event-date', 'Date and time', { type: 'datetime-local' })}
        {field('ticket_price', 'event-price', 'Ticket price', { type: 'number', min: 0, step: 'any', inputMode: 'decimal' })}
        {field('available_seats', 'event-seats', 'Available seats', { type: 'number', min: 0, step: 1, inputMode: 'numeric' })}
      </div>

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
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
          {submitting ? 'Saving…' : editing ? 'Save changes' : 'Create event'}
        </button>
      </div>
    </form>
  )
}
