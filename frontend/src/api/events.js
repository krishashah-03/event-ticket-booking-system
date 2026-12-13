import client from './client'

// GET /api/events: upcoming events.
export async function getEvents() {
  const { data } = await client.get('/api/events')
  return data
}

// GET /api/events/search: `params` holds only the filters that have a value.
export async function searchEvents(params) {
  const { data } = await client.get('/api/events/search', { params })
  return data
}

// Admin only: POST /api/events
export async function createEvent(payload) {
  const { data } = await client.post('/api/events', payload)
  return data
}

// Admin only: PUT /api/events/:id
export async function updateEvent(id, payload) {
  const { data } = await client.put(`/api/events/${id}`, payload)
  return data
}

// Admin only: DELETE /api/events/:id (422 when the event has bookings)
export async function deleteEvent(id) {
  await client.delete(`/api/events/${id}`)
}

// Admin only: POST /api/events/:id/add-seats; returns the updated event.
export async function addSeats(id, seats) {
  const { data } = await client.post(`/api/events/${id}/add-seats`, { seats })
  return data
}
