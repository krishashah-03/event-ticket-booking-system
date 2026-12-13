import { describe, expect, it } from 'vitest'
import client from './client'
import { bookEvent } from './bookings'

describe('bookEvent', () => {
  it('POSTs { tickets } to /api/events/:id/book and returns the booking', async () => {
    let sent
    client.defaults.adapter = async (config) => {
      sent = config
      return { data: { id: 5 }, status: 201, statusText: 'Created', headers: {}, config }
    }

    const booking = await bookEvent(7, 2)

    expect(sent.method).toBe('post')
    expect(sent.url).toBe('/api/events/7/book')
    expect(JSON.parse(sent.data)).toEqual({ tickets: 2 })
    expect(booking).toEqual({ id: 5 })
  })
})
