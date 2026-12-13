import { describe, expect, it } from 'vitest'
import client from './client'
import { addSeats, createEvent, deleteEvent, updateEvent } from './events'

function capture(data = {}) {
  const sent = {}
  client.defaults.adapter = async (config) => {
    Object.assign(sent, { method: config.method, url: config.url, body: config.data && JSON.parse(config.data) })
    return { data, status: 200, statusText: 'OK', headers: {}, config }
  }
  return sent
}

describe('admin event calls', () => {
  it('createEvent POSTs the payload to /api/events', async () => {
    const sent = capture({ id: 1 })
    const result = await createEvent({ name: 'A' })

    expect(sent).toMatchObject({ method: 'post', url: '/api/events', body: { name: 'A' } })
    expect(result).toEqual({ id: 1 })
  })

  it('updateEvent PUTs the payload to /api/events/:id', async () => {
    const sent = capture()
    await updateEvent(4, { name: 'B' })

    expect(sent).toMatchObject({ method: 'put', url: '/api/events/4', body: { name: 'B' } })
  })

  it('deleteEvent DELETEs /api/events/:id', async () => {
    const sent = capture()
    await deleteEvent(4)

    expect(sent).toMatchObject({ method: 'delete', url: '/api/events/4' })
  })

  it('addSeats POSTs { seats } to /api/events/:id/add-seats', async () => {
    const sent = capture({ id: 4, available_seats: 15 })
    const result = await addSeats(4, 5)

    expect(sent).toMatchObject({ method: 'post', url: '/api/events/4/add-seats', body: { seats: 5 } })
    expect(result.available_seats).toBe(15)
  })
})
