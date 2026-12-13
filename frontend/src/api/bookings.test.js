import { describe, expect, it } from 'vitest'
import client from './client'
import { bookEvent, cancelBooking, getMyBookings } from './bookings'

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

describe('getMyBookings', () => {
  it('GETs /api/bookings/me and returns the list', async () => {
    let sent
    client.defaults.adapter = async (config) => {
      sent = config
      return { data: [{ id: 1 }], status: 200, statusText: 'OK', headers: {}, config }
    }

    const bookings = await getMyBookings()

    expect(sent.method).toBe('get')
    expect(sent.url).toBe('/api/bookings/me')
    expect(bookings).toEqual([{ id: 1 }])
  })
})

describe('cancelBooking', () => {
  it('POSTs to /api/bookings/:id/cancel', async () => {
    let sent
    client.defaults.adapter = async (config) => {
      sent = config
      return { data: { id: 9, status: 'cancelled' }, status: 200, statusText: 'OK', headers: {}, config }
    }

    const booking = await cancelBooking(9)

    expect(sent.method).toBe('post')
    expect(sent.url).toBe('/api/bookings/9/cancel')
    expect(booking.status).toBe('cancelled')
  })
})
