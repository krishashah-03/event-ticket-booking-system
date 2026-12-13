import client from './client'

// POST /api/events/:id/book
export async function bookEvent(eventId, tickets) {
  const { data } = await client.post(`/api/events/${eventId}/book`, { tickets })
  return data
}
