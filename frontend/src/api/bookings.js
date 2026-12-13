import client from './client'

// POST /api/events/:id/book
export async function bookEvent(eventId, tickets) {
  const { data } = await client.post(`/api/events/${eventId}/book`, { tickets })
  return data
}

// GET /api/bookings/me (newest first)
export async function getMyBookings() {
  const { data } = await client.get('/api/bookings/me')
  return data
}

// POST /api/bookings/:id/cancel
export async function cancelBooking(bookingId) {
  const { data } = await client.post(`/api/bookings/${bookingId}/cancel`)
  return data
}
