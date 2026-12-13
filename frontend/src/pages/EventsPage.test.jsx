import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import toast from 'react-hot-toast'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as bookingsApi from '../api/bookings'
import * as eventsApi from '../api/events'
import EventsPage from './EventsPage'

vi.mock('../api/bookings')
vi.mock('../api/events')
vi.mock('react-hot-toast', () => ({ default: { error: vi.fn(), success: vi.fn() } }))

const makeEvent = (overrides) => ({
  id: 1,
  event_code: 'CON001',
  name: 'Summer Rock Festival',
  venue: 'Riverside Arena',
  category: 'Concert',
  event_date_time: new Date(2026, 11, 20, 19, 30).toISOString(),
  ticket_price: '85.0',
  available_seats: 50,
  ...overrides,
})

const rockFestival = makeEvent()
const hamlet = makeEvent({ id: 2, event_code: 'THR001', name: 'Hamlet', category: 'Theatre', venue: 'Royal Playhouse' })

describe('EventsPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    eventsApi.getEvents.mockResolvedValue([rockFestival, hamlet])
    eventsApi.searchEvents.mockResolvedValue([rockFestival])
  })

  it('shows a header and loads the upcoming events from GET /api/events', async () => {
    render(<EventsPage />)

    expect(screen.getByRole('heading', { name: /^events$/i })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Summer Rock Festival' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Hamlet' })).toBeInTheDocument()
    expect(eventsApi.getEvents).toHaveBeenCalledTimes(1)
    expect(eventsApi.searchEvents).not.toHaveBeenCalled()
  })

  it('shows skeleton cards while loading', () => {
    eventsApi.getEvents.mockReturnValue(new Promise(() => {}))
    render(<EventsPage />)

    expect(screen.getAllByTestId('event-skeleton').length).toBeGreaterThan(0)
  })

  it('searches once, after the user stops typing, with the matching params', async () => {
    const user = userEvent.setup()
    render(<EventsPage />)
    await screen.findByRole('heading', { name: 'Hamlet' })

    await user.type(screen.getByLabelText('Search by name'), 'rock')

    await waitFor(() => expect(eventsApi.searchEvents).toHaveBeenCalledWith({ name: 'rock' }))
    expect(eventsApi.searchEvents).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Hamlet' })).not.toBeInTheDocument())
  })

  it('combines several filters into one search', async () => {
    const user = userEvent.setup()
    render(<EventsPage />)
    await screen.findByRole('heading', { name: 'Hamlet' })

    await user.type(screen.getByLabelText('Venue'), 'Arena')
    await user.selectOptions(screen.getByLabelText('Category'), 'concert')
    fireEvent.change(screen.getByLabelText('From date'), { target: { value: '2026-12-01' } })
    fireEvent.change(screen.getByLabelText('To date'), { target: { value: '2026-12-31' } })
    fireEvent.change(screen.getByLabelText('Min price'), { target: { value: '50' } })
    fireEvent.change(screen.getByLabelText('Max price'), { target: { value: '200' } })

    await waitFor(() =>
      expect(eventsApi.searchEvents).toHaveBeenCalledWith({
        venue: 'Arena',
        category: 'concert',
        start_date: '2026-12-01',
        end_date: '2026-12-31',
        min_price: '50',
        max_price: '200',
      }),
    )
    expect(eventsApi.searchEvents).toHaveBeenCalledTimes(1)
  })

  it('goes back to GET /api/events when filters are cleared', async () => {
    const user = userEvent.setup()
    render(<EventsPage />)
    await screen.findByRole('heading', { name: 'Hamlet' })

    await user.type(screen.getByLabelText('Search by name'), 'rock')
    await waitFor(() => expect(eventsApi.searchEvents).toHaveBeenCalled())

    await user.click(screen.getByRole('button', { name: /clear filters/i }))

    await waitFor(() => expect(eventsApi.getEvents).toHaveBeenCalledTimes(2))
    expect(screen.getByLabelText('Search by name')).toHaveValue('')
    expect(await screen.findByRole('heading', { name: 'Hamlet' })).toBeInTheDocument()
  })

  it('shows an empty state with a clear button when nothing matches', async () => {
    eventsApi.searchEvents.mockResolvedValue([])
    const user = userEvent.setup()
    render(<EventsPage />)
    await screen.findByRole('heading', { name: 'Hamlet' })

    await user.type(screen.getByLabelText('Search by name'), 'zzz')

    expect(await screen.findByText(/no events match/i)).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /clear filters/i }).length).toBeGreaterThan(1)
  })

  it('shows a friendly message when there are no upcoming events at all', async () => {
    eventsApi.getEvents.mockResolvedValue([])
    render(<EventsPage />)

    expect(await screen.findByText(/no upcoming events/i)).toBeInTheDocument()
  })

  it('shows API errors as a toast', async () => {
    eventsApi.getEvents.mockRejectedValue({ response: { data: { error: 'Something broke' } } })
    render(<EventsPage />)

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Something broke'))
  })

  describe('booking from a card', () => {
    async function bookFirstEvent(user) {
      await screen.findByRole('heading', { name: 'Summer Rock Festival' })
      await user.click(screen.getAllByRole('button', { name: 'Book' })[0])
      await user.click(screen.getByRole('button', { name: 'Confirm booking' }))
    }

    it('reduces that card\'s seats right away without refetching', async () => {
      bookingsApi.bookEvent.mockResolvedValue({ id: 1 })
      const user = userEvent.setup()
      render(<EventsPage />)

      await bookFirstEvent(user)

      expect(bookingsApi.bookEvent).toHaveBeenCalledWith(1, 1)
      expect(await screen.findByText('49 seats left')).toBeInTheDocument()
      expect(eventsApi.getEvents).toHaveBeenCalledTimes(1)
    })

    it('shows the API error and re-fetches the events so the seat count is correct', async () => {
      eventsApi.getEvents
        .mockResolvedValueOnce([rockFestival, hamlet])
        .mockResolvedValueOnce([{ ...rockFestival, available_seats: 0 }, hamlet])
      bookingsApi.bookEvent.mockRejectedValue({ response: { data: { errors: ['Not enough seats available'] } } })
      const user = userEvent.setup()
      render(<EventsPage />)

      await bookFirstEvent(user)

      await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Not enough seats available'))
      await waitFor(() => expect(eventsApi.getEvents).toHaveBeenCalledTimes(2))
      expect(await screen.findByText('0 seats left')).toBeInTheDocument()
    })
  })
})
