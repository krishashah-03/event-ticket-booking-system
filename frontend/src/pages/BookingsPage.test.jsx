import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import toast from 'react-hot-toast'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as bookingsApi from '../api/bookings'
import BookingsPage from './BookingsPage'

vi.mock('../api/bookings')
vi.mock('react-hot-toast', () => ({ default: { error: vi.fn(), success: vi.fn() } }))

const DAY = 86400000
const makeBooking = (overrides = {}, event = {}) => ({
  id: 1,
  quantity: 2,
  total_price: '170.0',
  status: 'confirmed',
  cancellable: true,
  created_at: new Date(2026, 10, 1, 10, 0).toISOString(),
  event: {
    id: 10,
    name: 'Summer Rock Festival',
    venue: 'Riverside Arena',
    category: 'Concert',
    event_date_time: new Date(Date.now() + 30 * DAY).toISOString(),
    ticket_price: '85.0',
    ...event,
  },
  ...overrides,
})

const active = makeBooking()
const cancelled = makeBooking(
  { id: 2, status: 'cancelled', cancellable: false, quantity: 1, total_price: '40.0' },
  { id: 11, name: 'Hamlet', category: 'Theatre', ticket_price: '40.0' },
)
const passed = makeBooking(
  { id: 3, cancellable: false, quantity: 3, total_price: '90.0' },
  { id: 12, name: 'Old Conference', category: 'Conference', ticket_price: '30.0', event_date_time: new Date(Date.now() - 5 * DAY).toISOString() },
)

function mockMatchMedia(matches) {
  window.matchMedia = (query) => ({
    matches,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  })
}

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/bookings']}>
      <Routes>
        <Route path="/bookings" element={<BookingsPage />} />
        <Route path="/events" element={<p>Events screen</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

const rowFor = (name) => screen.getByRole('heading', { name }).closest('article')

describe('BookingsPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    mockMatchMedia(false)
    bookingsApi.getMyBookings.mockResolvedValue([active, cancelled, passed])
  })

  afterEach(() => mockMatchMedia(false))

  it('loads the bookings from GET /api/bookings/me and shows their details', async () => {
    renderPage()

    expect(await screen.findByRole('heading', { name: 'Summer Rock Festival' })).toBeInTheDocument()
    expect(bookingsApi.getMyBookings).toHaveBeenCalledTimes(1)

    const card = within(rowFor('Summer Rock Festival'))
    expect(card.getByText('Concert')).toBeInTheDocument()
    expect(card.getByText('Riverside Arena')).toBeInTheDocument()
    expect(card.getByText(/20\d\d · /)).toBeInTheDocument()
    expect(card.getByTestId('booking-tickets')).toHaveTextContent('2')
    expect(card.getByTestId('booking-price')).toHaveTextContent('₹85')
    expect(card.getByTestId('booking-total')).toHaveTextContent('₹170')
    expect(card.getByText(/Booked/)).toBeInTheDocument()
  })

  it('shows skeletons while loading', () => {
    bookingsApi.getMyBookings.mockReturnValue(new Promise(() => {}))
    renderPage()

    expect(screen.getAllByTestId('booking-skeleton').length).toBeGreaterThan(0)
  })

  it('renders the correct status chips', async () => {
    renderPage()
    await screen.findByRole('heading', { name: 'Hamlet' })

    expect(within(rowFor('Summer Rock Festival')).getByText('Confirmed')).toHaveClass('bg-green-100')
    expect(within(rowFor('Summer Rock Festival')).queryByText('Event passed')).not.toBeInTheDocument()
    expect(within(rowFor('Hamlet')).getByText('Cancelled')).toHaveClass('bg-slate-200')
    expect(within(rowFor('Hamlet')).queryByText('Event passed')).not.toBeInTheDocument()
    expect(within(rowFor('Old Conference')).getByText('Confirmed')).toBeInTheDocument()
    expect(within(rowFor('Old Conference')).getByText('Event passed')).toBeInTheDocument()
  })

  it('fades cancelled and past bookings but not active ones', async () => {
    renderPage()
    await screen.findByRole('heading', { name: 'Hamlet' })

    expect(rowFor('Hamlet')).toHaveClass('opacity-60')
    expect(rowFor('Old Conference')).toHaveClass('opacity-60')
    expect(rowFor('Summer Rock Festival')).not.toHaveClass('opacity-60')
  })

  it('shows the Cancel button only when cancellable is true', async () => {
    renderPage()
    await screen.findByRole('heading', { name: 'Hamlet' })

    expect(within(rowFor('Summer Rock Festival')).getByRole('button', { name: 'Cancel booking' })).toBeInTheDocument()
    expect(within(rowFor('Hamlet')).queryByRole('button', { name: 'Cancel booking' })).not.toBeInTheDocument()
    expect(within(rowFor('Old Conference')).queryByRole('button', { name: 'Cancel booking' })).not.toBeInTheDocument()
  })

  it('shows the number of active bookings and tickets held', async () => {
    renderPage()
    await screen.findByRole('heading', { name: 'Hamlet' })

    expect(screen.getByTestId('summary-active')).toHaveTextContent('1')
    expect(screen.getByTestId('summary-tickets')).toHaveTextContent('2')
  })

  it('switches between All, Active and Cancelled', async () => {
    const user = userEvent.setup()
    renderPage()
    await screen.findByRole('heading', { name: 'Hamlet' })
    expect(screen.getByRole('tab', { name: 'All' })).toHaveAttribute('aria-selected', 'true')

    await user.click(screen.getByRole('tab', { name: 'Active' }))
    expect(screen.getByRole('heading', { name: 'Summer Rock Festival' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Hamlet' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Old Conference' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Cancelled' }))
    expect(screen.getByRole('heading', { name: 'Hamlet' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Summer Rock Festival' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'All' }))
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(3)
  })

  it('shows a friendly empty state with a Browse events button', async () => {
    const user = userEvent.setup()
    bookingsApi.getMyBookings.mockResolvedValue([])
    renderPage()

    expect(await screen.findByText(/no bookings yet/i)).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Browse events' }))
    expect(screen.getByText('Events screen')).toBeInTheDocument()
  })

  it('toasts the API message when loading fails', async () => {
    bookingsApi.getMyBookings.mockRejectedValue({ response: { data: { error: 'Boom' } } })
    renderPage()

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Boom'))
  })

  describe('cancelling', () => {
    const openModal = async (user) => {
      renderPage()
      await screen.findByRole('heading', { name: 'Summer Rock Festival' })
      await user.click(within(rowFor('Summer Rock Festival')).getByRole('button', { name: 'Cancel booking' }))
      return screen.getByRole('dialog')
    }

    it('asks for confirmation and says how many tickets will be returned', async () => {
      const dialog = within(await openModal(userEvent.setup()))

      expect(dialog.getByText(/2 tickets will be returned/i)).toBeInTheDocument()
      expect(bookingsApi.cancelBooking).not.toHaveBeenCalled()
    })

    it('uses the singular for one ticket', async () => {
      bookingsApi.getMyBookings.mockResolvedValue([makeBooking({ quantity: 1 })])
      const user = userEvent.setup()
      renderPage()
      await user.click(await screen.findByRole('button', { name: 'Cancel booking' }))

      expect(within(screen.getByRole('dialog')).getByText(/1 ticket will be returned/i)).toBeInTheDocument()
    })

    it('does nothing when the user keeps the booking', async () => {
      const user = userEvent.setup()
      const dialog = within(await openModal(user))

      await user.click(dialog.getByRole('button', { name: 'Keep booking' }))

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(bookingsApi.cancelBooking).not.toHaveBeenCalled()
    })

    it('calls POST /api/bookings/:id/cancel and marks that booking cancelled in place', async () => {
      const user = userEvent.setup()
      bookingsApi.cancelBooking.mockResolvedValue({ id: 1, status: 'cancelled' })
      const dialog = within(await openModal(user))

      await user.click(dialog.getByRole('button', { name: 'Cancel booking' }))

      await waitFor(() => expect(within(rowFor('Summer Rock Festival')).getByText('Cancelled')).toBeInTheDocument())
      expect(bookingsApi.cancelBooking).toHaveBeenCalledWith(1)
      expect(bookingsApi.cancelBooking).toHaveBeenCalledTimes(1)
      expect(within(rowFor('Summer Rock Festival')).queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument()
      expect(rowFor('Summer Rock Festival')).toHaveClass('opacity-60')
      expect(toast.success).toHaveBeenCalledTimes(1)
      expect(screen.getByTestId('summary-active')).toHaveTextContent('0')
      // Not refetched: updated in place.
      expect(bookingsApi.getMyBookings).toHaveBeenCalledTimes(1)
    })

    it('shows a loading state on that booking only while the request runs', async () => {
      const user = userEvent.setup()
      let finish
      bookingsApi.cancelBooking.mockReturnValue(new Promise((resolve) => (finish = resolve)))
      bookingsApi.getMyBookings.mockResolvedValue([active, makeBooking({ id: 4 }, { id: 13, name: 'Other Show' })])
      renderPage()
      await screen.findByRole('heading', { name: 'Other Show' })
      await user.click(within(rowFor('Summer Rock Festival')).getByRole('button', { name: 'Cancel booking' }))
      await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel booking' }))

      const busy = within(rowFor('Summer Rock Festival')).getByRole('button', { name: /cancelling/i })
      expect(busy).toBeDisabled()
      expect(within(rowFor('Other Show')).getByRole('button', { name: 'Cancel booking' })).toBeEnabled()

      finish({})
      await waitFor(() => expect(within(rowFor('Summer Rock Festival')).getByText('Cancelled')).toBeInTheDocument())
    })

    it('shows the API message and keeps the booking when cancelling fails', async () => {
      const user = userEvent.setup()
      bookingsApi.cancelBooking.mockRejectedValue({ response: { data: { error: 'Event has already started' } } })
      const dialog = within(await openModal(user))

      await user.click(dialog.getByRole('button', { name: 'Cancel booking' }))

      await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Event has already started'))
      const card = within(rowFor('Summer Rock Festival'))
      expect(card.getByText('Confirmed')).toBeInTheDocument()
      expect(card.getByRole('button', { name: 'Cancel booking' })).toBeEnabled()
      expect(toast.success).not.toHaveBeenCalled()
    })
  })

  describe('on desktop', () => {
    beforeEach(() => mockMatchMedia(true))

    it('shows a table with a row per booking', async () => {
      renderPage()
      await screen.findByRole('table')

      expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual(
        expect.arrayContaining(['Event', 'Tickets', 'Total paid', 'Status']),
      )
      const row = screen.getByRole('row', { name: /Summer Rock Festival/ })
      expect(within(row).getByText('Confirmed')).toBeInTheDocument()
      expect(within(row).getByRole('button', { name: 'Cancel booking' })).toBeInTheDocument()
      expect(within(screen.getByRole('row', { name: /Hamlet/ })).queryByRole('button')).not.toBeInTheDocument()
    })

    it('cancels from the table too', async () => {
      const user = userEvent.setup()
      bookingsApi.cancelBooking.mockResolvedValue({})
      renderPage()
      await screen.findByRole('table')

      await user.click(within(screen.getByRole('row', { name: /Summer Rock Festival/ })).getByRole('button', { name: 'Cancel booking' }))
      await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel booking' }))

      await waitFor(() => expect(within(screen.getByRole('row', { name: /Summer Rock Festival/ })).getByText('Cancelled')).toBeInTheDocument())
      expect(bookingsApi.cancelBooking).toHaveBeenCalledWith(1)
    })
  })
})
