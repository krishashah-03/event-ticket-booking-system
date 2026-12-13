export const CATEGORIES = ['Concert', 'Conference', 'Sports', 'Theatre']

export const EMPTY_EVENT_FORM = {
  event_code: '',
  name: '',
  venue: '',
  category: '',
  event_date_time: '',
  ticket_price: '',
  available_seats: '',
}

const pad = (n) => String(n).padStart(2, '0')

// ISO string -> value for <input type="datetime-local"> in the user's local time.
export function toLocalInput(iso) {
  const d = new Date(iso)

  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function toFormValues(event) {
  const category = CATEGORIES.find((c) => c.toLowerCase() === String(event.category).toLowerCase()) ?? event.category

  return {
    event_code: event.event_code,
    name: event.name,
    venue: event.venue,
    category,
    event_date_time: toLocalInput(event.event_date_time),
    ticket_price: String(Number(event.ticket_price)),
    available_seats: String(event.available_seats),
  }
}

export function toEventPayload(values) {
  return {
    event_code: values.event_code.trim(),
    name: values.name.trim(),
    venue: values.venue.trim(),
    category: values.category,
    event_date_time: new Date(values.event_date_time).toISOString(),
    ticket_price: Number(values.ticket_price),
    available_seats: Number(values.available_seats),
  }
}

const isBlank = (value) => String(value).trim() === ''

// Returns { field: message } (empty when valid).
export function validateEventForm(values, { creating }) {
  const errors = {}
  const required = [
    ['event_code', 'Event code'],
    ['name', 'Name'],
    ['venue', 'Venue'],
    ['category', 'Category'],
    ['event_date_time', 'Date and time'],
    ['ticket_price', 'Price'],
    ['available_seats', 'Seats'],
  ]
  required.forEach(([field, label]) => {
    if (isBlank(values[field])) errors[field] = `${label} is required`
  })

  if (!errors.ticket_price && !(Number.isFinite(Number(values.ticket_price)) && Number(values.ticket_price) >= 0)) {
    errors.ticket_price = 'Price must be 0 or more'
  }
  if (!errors.available_seats && !/^\d+$/.test(String(values.available_seats).trim())) {
    errors.available_seats = 'Seats must be a whole number of 0 or more'
  }
  if (!errors.event_date_time) {
    const date = new Date(values.event_date_time)
    if (Number.isNaN(date.getTime())) errors.event_date_time = 'Enter a valid date and time'
    else if (creating && date <= new Date()) errors.event_date_time = 'Date must be in the future'
  }

  return errors
}
