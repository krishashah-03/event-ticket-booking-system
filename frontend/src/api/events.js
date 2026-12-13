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
