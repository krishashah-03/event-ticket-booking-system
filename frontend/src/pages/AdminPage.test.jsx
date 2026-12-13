import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import toast from 'react-hot-toast'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as eventsApi from '../api/events'
import AdminPage from './AdminPage'

vi.mock('../api/events')
vi.mock('react-hot-toast', () => ({ default: { error: vi.fn(), success: vi.fn() } }))

const makeEvent = (overrides) => ({
  id: 1,
  event_code: 'CON001',
  name: 'Summer Rock Festival',
  venue: 'Riverside Arena',
  category: 'Concert',
  event_date_time: new Date(2099, 5, 20, 19, 30).toISOString(),
  ticket_price: '85.0',
  available_seats: 50,
  ...overrides,
})

const rock = makeEvent()
const hamlet = makeEvent({ id: 2, event_code: 'THR001', name: 'Hamlet', category: 'Theatre', venue: 'Playhouse', available_seats: 0 })

function mockMatchMedia(matches) {
  window.matchMedia = (query) => ({
    matches,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })
}

const row = (name) => screen.getByRole('row', { name: new RegExp(name) })

async function renderLoaded() {
  render(<AdminPage />)
  await screen.findByRole('row', { name: /Summer Rock Festival/ })
}

describe('AdminPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    mockMatchMedia(true)
    eventsApi.getEvents.mockResolvedValue([rock, hamlet])
  })

  it('loads upcoming events into a management table', async () => {
    await renderLoaded()

    expect(eventsApi.getEvents).toHaveBeenCalledTimes(1)
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual(
      expect.arrayContaining(['Code', 'Name', 'Category', 'Venue', 'Date & time', 'Price', 'Seats', 'Actions']),
    )
    const r = within(row('Summer Rock Festival'))
    expect(r.getByText('CON001')).toBeInTheDocument()
    expect(r.getByText('Concert')).toBeInTheDocument()
    expect(r.getByText('Riverside Arena')).toBeInTheDocument()
    expect(r.getByText('₹85')).toBeInTheDocument()
    expect(r.getByText('50')).toBeInTheDocument()
  })

  it('shows stat cards: upcoming events, seats available, sold out', async () => {
    await renderLoaded()

    expect(screen.getByTestId('stat-events')).toHaveTextContent('2')
    expect(screen.getByTestId('stat-seats')).toHaveTextContent('50')
    expect(screen.getByTestId('stat-soldout')).toHaveTextContent('1')
  })

  it('filters the table by name or code', async () => {
    const user = userEvent.setup()
    await renderLoaded()

    await user.type(screen.getByLabelText('Search events'), 'thr0')
    expect(screen.queryByRole('row', { name: /Summer Rock Festival/ })).not.toBeInTheDocument()
    expect(row('Hamlet')).toBeInTheDocument()

    await user.clear(screen.getByLabelText('Search events'))
    await user.type(screen.getByLabelText('Search events'), 'rock')
    expect(screen.queryByRole('row', { name: /Hamlet/ })).not.toBeInTheDocument()
    expect(row('Summer Rock Festival')).toBeInTheDocument()
  })

  it('shows stacked cards on mobile', async () => {
    mockMatchMedia(false)
    render(<AdminPage />)

    expect(await screen.findByRole('heading', { name: 'Summer Rock Festival' })).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  describe('creating', () => {
    it('opens the form from New Event, posts the payload and adds the event to the table', async () => {
      const user = userEvent.setup()
      const created = makeEvent({ id: 9, event_code: 'SPT001', name: 'Derby', category: 'Sports', available_seats: 30 })
      eventsApi.createEvent.mockResolvedValue(created)
      await renderLoaded()

      await user.click(screen.getByRole('button', { name: 'New Event' }))
      const dialog = within(screen.getByRole('dialog'))
      await user.type(dialog.getByLabelText('Event code'), 'SPT001')
      await user.type(dialog.getByLabelText('Name'), 'Derby')
      await user.type(dialog.getByLabelText('Venue'), 'Stadium')
      await user.selectOptions(dialog.getByLabelText('Category'), 'Sports')
      fireEvent.change(dialog.getByLabelText('Date and time'), { target: { value: '2099-03-01T18:00' } })
      await user.type(dialog.getByLabelText('Ticket price'), '20')
      await user.type(dialog.getByLabelText('Available seats'), '30')
      await user.click(dialog.getByRole('button', { name: 'Create event' }))

      await waitFor(() => expect(eventsApi.createEvent).toHaveBeenCalledTimes(1))
      expect(eventsApi.createEvent).toHaveBeenCalledWith({
        event_code: 'SPT001',
        name: 'Derby',
        venue: 'Stadium',
        category: 'Sports',
        event_date_time: new Date('2099-03-01T18:00').toISOString(),
        ticket_price: 20,
        available_seats: 30,
      })
      expect(await screen.findByRole('row', { name: /Derby/ })).toBeInTheDocument()
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(toast.success).toHaveBeenCalledTimes(1)
      expect(eventsApi.getEvents).toHaveBeenCalledTimes(1)
    })
  })

  describe('editing', () => {
    it('opens a pre-filled form, PUTs to /api/events/:id and updates the row', async () => {
      const user = userEvent.setup()
      eventsApi.updateEvent.mockImplementation(async (id, payload) => ({ ...rock, ...payload }))
      await renderLoaded()

      await user.click(within(row('Summer Rock Festival')).getByRole('button', { name: 'Edit' }))
      const dialog = within(screen.getByRole('dialog'))
      expect(dialog.getByLabelText('Name')).toHaveValue('Summer Rock Festival')
      await user.clear(dialog.getByLabelText('Name'))
      await user.type(dialog.getByLabelText('Name'), 'Winter Rock Festival')
      await user.click(dialog.getByRole('button', { name: 'Save changes' }))

      await waitFor(() => expect(eventsApi.updateEvent).toHaveBeenCalledTimes(1))
      expect(eventsApi.updateEvent.mock.calls[0][0]).toBe(1)
      expect(eventsApi.updateEvent.mock.calls[0][1]).toMatchObject({ name: 'Winter Rock Festival', event_code: 'CON001', ticket_price: 85 })
      expect(await screen.findByRole('row', { name: /Winter Rock Festival/ })).toBeInTheDocument()
      expect(toast.success).toHaveBeenCalledTimes(1)
    })

    it('shows a duplicate-code error from the server inside the form', async () => {
      const user = userEvent.setup()
      eventsApi.updateEvent.mockRejectedValue({ response: { data: { errors: ['Event code has already been taken'] } } })
      await renderLoaded()

      await user.click(within(row('Summer Rock Festival')).getByRole('button', { name: 'Edit' }))
      await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Save changes' }))

      expect(await within(screen.getByRole('dialog')).findByText('Event code has already been taken')).toBeInTheDocument()
    })
  })

  describe('deleting', () => {
    const openDelete = async (user) => {
      await renderLoaded()
      await user.click(within(row('Summer Rock Festival')).getByRole('button', { name: 'Delete' }))
      return within(screen.getByRole('dialog'))
    }

    it('confirms with the event name, DELETEs and removes the row', async () => {
      const user = userEvent.setup()
      eventsApi.deleteEvent.mockResolvedValue(undefined)
      const dialog = await openDelete(user)
      expect(dialog.getByText(/Summer Rock Festival/)).toBeInTheDocument()
      expect(eventsApi.deleteEvent).not.toHaveBeenCalled()

      await user.click(dialog.getByRole('button', { name: 'Delete event' }))

      await waitFor(() => expect(screen.queryByRole('row', { name: /Summer Rock Festival/ })).not.toBeInTheDocument())
      expect(eventsApi.deleteEvent).toHaveBeenCalledWith(1)
      expect(toast.success).toHaveBeenCalledTimes(1)
      expect(screen.getByTestId('stat-events')).toHaveTextContent('1')
    })

    it('shows the 422 message in a toast and keeps the event when it has bookings', async () => {
      const user = userEvent.setup()
      eventsApi.deleteEvent.mockRejectedValue({
        response: { status: 422, data: { errors: ['Event cannot be deleted because it has bookings'] } },
      })
      const dialog = await openDelete(user)

      await user.click(dialog.getByRole('button', { name: 'Delete event' }))

      await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Event cannot be deleted because it has bookings'))
      expect(row('Summer Rock Festival')).toBeInTheDocument()
      expect(toast.success).not.toHaveBeenCalled()
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  describe('adding seats', () => {
    const openSeats = async (user) => {
      await renderLoaded()
      await user.click(within(row('Summer Rock Festival')).getByRole('button', { name: 'Add seats' }))
      return within(screen.getByRole('dialog'))
    }

    it('POSTs { seats: n } and updates the seat count', async () => {
      const user = userEvent.setup()
      eventsApi.addSeats.mockResolvedValue({ ...rock, available_seats: 60 })
      const dialog = await openSeats(user)

      await user.type(dialog.getByLabelText('Seats to add'), '10')
      await user.click(dialog.getByRole('button', { name: 'Add seats' }))

      await waitFor(() => expect(eventsApi.addSeats).toHaveBeenCalledWith(1, 10))
      await waitFor(() => expect(within(row('Summer Rock Festival')).getByText('60')).toBeInTheDocument())
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(toast.success).toHaveBeenCalledTimes(1)
      expect(screen.getByTestId('stat-seats')).toHaveTextContent('60')
    })

    it('rejects anything but a whole number of at least 1', async () => {
      const user = userEvent.setup()
      const dialog = await openSeats(user)

      await user.click(dialog.getByRole('button', { name: 'Add seats' }))
      expect(dialog.getByText('Enter a whole number of at least 1')).toBeInTheDocument()

      await user.type(dialog.getByLabelText('Seats to add'), '0')
      await user.click(dialog.getByRole('button', { name: 'Add seats' }))
      expect(dialog.getByText('Enter a whole number of at least 1')).toBeInTheDocument()

      await user.clear(dialog.getByLabelText('Seats to add'))
      await user.type(dialog.getByLabelText('Seats to add'), '2.5')
      await user.click(dialog.getByRole('button', { name: 'Add seats' }))
      expect(dialog.getByText('Enter a whole number of at least 1')).toBeInTheDocument()
      expect(eventsApi.addSeats).not.toHaveBeenCalled()
    })

    it('shows a server error inside the modal', async () => {
      const user = userEvent.setup()
      eventsApi.addSeats.mockRejectedValue({ response: { data: { errors: ['Seats must be a positive whole number'] } } })
      const dialog = await openSeats(user)

      await user.type(dialog.getByLabelText('Seats to add'), '5')
      await user.click(dialog.getByRole('button', { name: 'Add seats' }))

      expect(await dialog.findByText('Seats must be a positive whole number')).toBeInTheDocument()
    })
  })

  it('toasts when loading fails', async () => {
    eventsApi.getEvents.mockRejectedValue({ response: { data: { error: 'Boom' } } })
    render(<AdminPage />)

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Boom'))
  })
})
