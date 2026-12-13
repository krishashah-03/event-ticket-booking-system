import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import toast from 'react-hot-toast'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as bookingsApi from '../../api/bookings'
import BookingControls from './BookingControls'

vi.mock('../../api/bookings')
vi.mock('react-hot-toast', () => ({ default: { error: vi.fn(), success: vi.fn() } }))

const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)

const baseEvent = {
  id: 42,
  event_code: 'CON001',
  name: 'Summer Rock Festival',
  venue: 'Riverside Arena',
  category: 'Concert',
  event_date_time: tomorrow.toISOString(),
  ticket_price: '85.0',
  available_seats: 5,
}

function renderControls(overrides = {}) {
  const onBooked = vi.fn()
  const onBookingFailed = vi.fn()
  render(
    <BookingControls
      event={{ ...baseEvent, ...overrides }}
      onBooked={onBooked}
      onBookingFailed={onBookingFailed}
    />,
  )
  return { onBooked, onBookingFailed }
}

const quantity = () => screen.getByTestId('quantity-value')
const plus = () => screen.getByRole('button', { name: /increase tickets/i })
const minus = () => screen.getByRole('button', { name: /decrease tickets/i })

async function pickTickets(user, count) {
  for (let i = 1; i < count; i += 1) await user.click(plus())
}

describe('BookingControls', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  describe('availability', () => {
    it('enables the picker and the Book button for an upcoming event with seats', () => {
      renderControls()

      expect(screen.getByRole('button', { name: 'Book' })).toBeEnabled()
      expect(quantity()).toHaveTextContent('1')
    })

    it('disables everything and says "Sold out" when there are no seats left', () => {
      renderControls({ available_seats: 0 })

      const button = screen.getByRole('button', { name: 'Sold out' })
      expect(button).toBeDisabled()
      expect(button).toHaveAttribute('title', 'Sold out')
      expect(plus()).toBeDisabled()
      expect(minus()).toBeDisabled()
    })

    it('disables everything and says "Event started" for an event that has already started', () => {
      renderControls({ event_date_time: new Date(Date.now() - 60 * 1000).toISOString() })

      const button = screen.getByRole('button', { name: 'Event started' })
      expect(button).toBeDisabled()
      expect(button).toHaveAttribute('title', 'Event started')
      expect(plus()).toBeDisabled()
      expect(minus()).toBeDisabled()
    })

    it('treats an event starting right now as started', () => {
      renderControls({ event_date_time: new Date().toISOString() })

      expect(screen.getByRole('button', { name: 'Event started' })).toBeDisabled()
    })
  })

  describe('quantity picker', () => {
    it('cannot go below 1', async () => {
      const user = userEvent.setup()
      renderControls()

      expect(minus()).toBeDisabled()
      await user.click(minus())

      expect(quantity()).toHaveTextContent('1')
    })

    it('cannot go above the seats available', async () => {
      const user = userEvent.setup()
      renderControls({ available_seats: 3 })

      await user.click(plus())
      await user.click(plus())
      expect(quantity()).toHaveTextContent('3')
      expect(plus()).toBeDisabled()

      await user.click(plus())
      expect(quantity()).toHaveTextContent('3')
    })

    it('goes up and down within the limits', async () => {
      const user = userEvent.setup()
      renderControls()

      await user.click(plus())
      await user.click(plus())
      expect(quantity()).toHaveTextContent('3')

      await user.click(minus())
      expect(quantity()).toHaveTextContent('2')
    })
  })

  describe('confirmation modal', () => {
    it('shows the event details, number of tickets, price per ticket and the correct total', async () => {
      const user = userEvent.setup()
      renderControls()
      await pickTickets(user, 3)

      await user.click(screen.getByRole('button', { name: 'Book' }))

      const dialog = screen.getByRole('dialog')
      expect(within(dialog).getByText('Summer Rock Festival')).toBeInTheDocument()
      expect(within(dialog).getByText('Riverside Arena')).toBeInTheDocument()
      expect(within(dialog).getByText(/\d{4} · \d{1,2}:\d{2} (AM|PM)/)).toBeInTheDocument()
      expect(within(dialog).getByTestId('modal-tickets')).toHaveTextContent('3')
      expect(within(dialog).getByTestId('modal-price')).toHaveTextContent('₹85')
      expect(within(dialog).getByTestId('modal-total')).toHaveTextContent('₹255')
    })

    it('closes without booking when Cancel is clicked', async () => {
      const user = userEvent.setup()
      renderControls()

      await user.click(screen.getByRole('button', { name: 'Book' }))
      await user.click(screen.getByRole('button', { name: 'Cancel' }))

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(bookingsApi.bookEvent).not.toHaveBeenCalled()
    })
  })

  describe('confirming', () => {
    it('sends POST /api/events/:id/book with the ticket count', async () => {
      bookingsApi.bookEvent.mockResolvedValue({ id: 1 })
      const user = userEvent.setup()
      renderControls()
      await pickTickets(user, 2)

      await user.click(screen.getByRole('button', { name: 'Book' }))
      await user.click(screen.getByRole('button', { name: 'Confirm booking' }))

      expect(bookingsApi.bookEvent).toHaveBeenCalledWith(42, 2)
    })

    it('shows a loading state and cannot be submitted twice', async () => {
      bookingsApi.bookEvent.mockReturnValue(new Promise(() => {}))
      const user = userEvent.setup()
      renderControls()

      await user.click(screen.getByRole('button', { name: 'Book' }))
      await user.click(screen.getByRole('button', { name: 'Confirm booking' }))

      const busy = screen.getByRole('button', { name: /booking…/i })
      expect(busy).toBeDisabled()
      await user.click(busy)
      expect(bookingsApi.bookEvent).toHaveBeenCalledTimes(1)
    })

    it('on success: toasts the total with a My Bookings link, closes, updates seats and resets the picker', async () => {
      bookingsApi.bookEvent.mockResolvedValue({ id: 1 })
      const user = userEvent.setup()
      const { onBooked } = renderControls()
      await pickTickets(user, 3)

      await user.click(screen.getByRole('button', { name: 'Book' }))
      await user.click(screen.getByRole('button', { name: 'Confirm booking' }))

      await waitFor(() => expect(onBooked).toHaveBeenCalledWith(42, 3))
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(quantity()).toHaveTextContent('1')

      expect(toast.success).toHaveBeenCalledTimes(1)
      const { container } = render(<MemoryRouter>{toast.success.mock.calls[0][0]}</MemoryRouter>)
      expect(container).toHaveTextContent('₹255')
      expect(within(container).getByRole('link', { name: /my bookings/i })).toHaveAttribute('href', '/bookings')
    })

    it('on error: shows the API message in a toast and asks for a refresh', async () => {
      bookingsApi.bookEvent.mockRejectedValue({ response: { data: { errors: ['Not enough seats available'] } } })
      const user = userEvent.setup()
      const { onBooked, onBookingFailed } = renderControls()

      await user.click(screen.getByRole('button', { name: 'Book' }))
      await user.click(screen.getByRole('button', { name: 'Confirm booking' }))

      await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Not enough seats available'))
      expect(onBookingFailed).toHaveBeenCalledTimes(1)
      expect(onBooked).not.toHaveBeenCalled()
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })
})
