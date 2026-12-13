import { hasEventStarted } from './format'

export const BOOKING_TABS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'cancelled', label: 'Cancelled' },
]

// Confirmed, but the event has already happened.
export const isEventPassed = (booking) => booking.status === 'confirmed' && hasEventStarted(booking.event.event_date_time)

// Confirmed and still to come.
export const isActive = (booking) => booking.status === 'confirmed' && !hasEventStarted(booking.event.event_date_time)

export function filterBookings(bookings, tab) {
  if (tab === 'active') return bookings.filter(isActive)
  if (tab === 'cancelled') return bookings.filter((booking) => booking.status === 'cancelled')

  return bookings
}

export function summarizeBookings(bookings) {
  const active = bookings.filter(isActive)

  return { activeCount: active.length, ticketsHeld: active.reduce((sum, booking) => sum + booking.quantity, 0) }
}

// Cancelled and past bookings are visually de-emphasised.
export const isFaded = (booking) => booking.status === 'cancelled' || isEventPassed(booking)
