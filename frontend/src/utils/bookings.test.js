import { describe, expect, it } from 'vitest'
import { filterBookings, isEventPassed, summarizeBookings } from './bookings'

const future = new Date(Date.now() + 86400000).toISOString()
const past = new Date(Date.now() - 86400000).toISOString()

const upcoming = { id: 1, status: 'confirmed', quantity: 2, event: { event_date_time: future } }
const passed = { id: 2, status: 'confirmed', quantity: 4, event: { event_date_time: past } }
const cancelled = { id: 3, status: 'cancelled', quantity: 5, event: { event_date_time: future } }
const all = [upcoming, passed, cancelled]

describe('isEventPassed', () => {
  it('is true only for confirmed bookings whose event has started', () => {
    expect(isEventPassed(passed)).toBe(true)
    expect(isEventPassed(upcoming)).toBe(false)
    expect(isEventPassed({ ...cancelled, event: { event_date_time: past } })).toBe(false)
  })
})

describe('filterBookings', () => {
  it('returns everything for "all"', () => {
    expect(filterBookings(all, 'all')).toEqual(all)
  })

  it('returns confirmed bookings for upcoming events for "active"', () => {
    expect(filterBookings(all, 'active')).toEqual([upcoming])
  })

  it('returns cancelled bookings for "cancelled"', () => {
    expect(filterBookings(all, 'cancelled')).toEqual([cancelled])
  })
})

describe('summarizeBookings', () => {
  it('counts active bookings and the tickets held in them', () => {
    expect(summarizeBookings(all)).toEqual({ activeCount: 1, ticketsHeld: 2 })
  })

  it('is zero for no bookings', () => {
    expect(summarizeBookings([])).toEqual({ activeCount: 0, ticketsHeld: 0 })
  })
})
