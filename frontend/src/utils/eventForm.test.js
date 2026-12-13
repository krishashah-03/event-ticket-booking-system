import { describe, expect, it } from 'vitest'
import { EMPTY_EVENT_FORM, toEventPayload, toFormValues, toLocalInput, validateEventForm } from './eventForm'

const valid = {
  event_code: 'CON001',
  name: 'Rock Fest',
  venue: 'Arena',
  category: 'Concert',
  event_date_time: '2099-01-15T19:30',
  ticket_price: '85',
  available_seats: '100',
}

describe('validateEventForm', () => {
  it('passes for valid values', () => {
    expect(validateEventForm(valid, { creating: true })).toEqual({})
  })

  it('requires every field', () => {
    const errors = validateEventForm(EMPTY_EVENT_FORM, { creating: true })

    expect(Object.keys(errors).sort()).toEqual(
      ['available_seats', 'category', 'event_code', 'event_date_time', 'name', 'ticket_price', 'venue'],
    )
    expect(errors.event_code).toBe('Event code is required')
  })

  it('treats whitespace-only text as missing', () => {
    expect(validateEventForm({ ...valid, name: '   ' }, { creating: true }).name).toBe('Name is required')
  })

  it('rejects a negative or non-numeric price but accepts 0', () => {
    expect(validateEventForm({ ...valid, ticket_price: '-1' }, { creating: true }).ticket_price).toBe('Price must be 0 or more')
    expect(validateEventForm({ ...valid, ticket_price: 'abc' }, { creating: true }).ticket_price).toBe('Price must be 0 or more')
    expect(validateEventForm({ ...valid, ticket_price: '0' }, { creating: true }).ticket_price).toBeUndefined()
  })

  it('requires seats to be a whole number of 0 or more', () => {
    const msg = 'Seats must be a whole number of 0 or more'
    expect(validateEventForm({ ...valid, available_seats: '-1' }, { creating: true }).available_seats).toBe(msg)
    expect(validateEventForm({ ...valid, available_seats: '2.5' }, { creating: true }).available_seats).toBe(msg)
    expect(validateEventForm({ ...valid, available_seats: '0' }, { creating: true }).available_seats).toBeUndefined()
  })

  it('requires a future date when creating, but not when editing', () => {
    const past = { ...valid, event_date_time: '2020-01-01T10:00' }

    expect(validateEventForm(past, { creating: true }).event_date_time).toBe('Date must be in the future')
    expect(validateEventForm(past, { creating: false }).event_date_time).toBeUndefined()
  })
})

describe('date conversion', () => {
  it('sends the local datetime as an ISO string', () => {
    expect(toEventPayload(valid).event_date_time).toBe(new Date('2099-01-15T19:30').toISOString())
  })

  it('converts an ISO string back to local time for editing', () => {
    const iso = new Date(2026, 11, 20, 19, 30).toISOString()

    expect(toLocalInput(iso)).toBe('2026-12-20T19:30')
  })
})

describe('toEventPayload', () => {
  it('trims text and converts numbers', () => {
    expect(toEventPayload({ ...valid, name: '  Rock Fest ', ticket_price: '85.5', available_seats: '100' })).toEqual({
      event_code: 'CON001',
      name: 'Rock Fest',
      venue: 'Arena',
      category: 'Concert',
      event_date_time: new Date('2099-01-15T19:30').toISOString(),
      ticket_price: 85.5,
      available_seats: 100,
    })
  })
})

describe('toFormValues', () => {
  it('pre-fills from an event, matching the category case-insensitively', () => {
    const iso = new Date(2026, 11, 20, 19, 30).toISOString()
    const values = toFormValues({ ...valid, id: 3, category: 'theatre', event_date_time: iso, ticket_price: '85.0', available_seats: 12 })

    expect(values).toMatchObject({
      category: 'Theatre',
      event_date_time: '2026-12-20T19:30',
      ticket_price: '85',
      available_seats: '12',
      event_code: 'CON001',
    })
  })
})
