import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import EventCard from './EventCard'

const baseEvent = {
  id: 1,
  event_code: 'CON001',
  name: 'Summer Rock Festival',
  venue: 'Riverside Arena',
  category: 'Concert',
  // Local time, so the formatted output does not depend on the machine's timezone.
  event_date_time: new Date(2026, 11, 20, 19, 30).toISOString(),
  ticket_price: '1500.0',
  available_seats: 50,
}

const renderCard = (overrides = {}) => render(<EventCard event={{ ...baseEvent, ...overrides }} />)

describe('EventCard', () => {
  it('shows the name, venue and category', () => {
    renderCard()

    expect(screen.getByRole('heading', { name: 'Summer Rock Festival' })).toBeInTheDocument()
    expect(screen.getByText('Riverside Arena')).toBeInTheDocument()
    expect(screen.getByText('Concert')).toBeInTheDocument()
  })

  it('formats the date and time readably', () => {
    renderCard()

    expect(screen.getByText('Sun, 20 Dec 2026 · 7:30 PM')).toBeInTheDocument()
  })

  it('formats the price in rupees', () => {
    renderCard()

    expect(screen.getByText('₹1,500')).toBeInTheDocument()
  })

  it('shows decimals only when the price has them', () => {
    renderCard({ ticket_price: '25.5' })

    expect(screen.getByText('₹25.50')).toBeInTheDocument()
  })

  it('shows the seats left without any badge when plenty remain', () => {
    renderCard({ available_seats: 50 })

    expect(screen.getByText('50 seats left')).toBeInTheDocument()
    expect(screen.queryByText('Sold out')).not.toBeInTheDocument()
    expect(screen.queryByText('Few left')).not.toBeInTheDocument()
  })

  it('shows a "Few left" badge at 10 seats or fewer', () => {
    renderCard({ available_seats: 10 })

    expect(screen.getByText('Few left')).toBeInTheDocument()
    expect(screen.getByText('10 seats left')).toBeInTheDocument()
    expect(screen.queryByText('Sold out')).not.toBeInTheDocument()
  })

  it('does not show "Few left" at 11 seats', () => {
    renderCard({ available_seats: 11 })

    expect(screen.queryByText('Few left')).not.toBeInTheDocument()
  })

  it('uses the singular for one seat', () => {
    renderCard({ available_seats: 1 })

    expect(screen.getByText('1 seat left')).toBeInTheDocument()
  })

  it('shows a "Sold out" badge when no seats are left', () => {
    renderCard({ available_seats: 0 })

    // The Book button also says "Sold out"; the badge is the <span>.
    expect(screen.getByText('Sold out', { selector: 'span' })).toBeInTheDocument()
    expect(screen.queryByText('Few left')).not.toBeInTheDocument()
  })

  it('uses a different badge color for each category', () => {
    const classNames = ['Concert', 'Conference', 'Sports', 'Theatre'].map((category) => {
      const { unmount } = renderCard({ category })
      const className = screen.getByText(category).className
      unmount()
      return className
    })

    expect(new Set(classNames).size).toBe(4)
  })

  it('has the booking controls in the booking area', () => {
    renderCard()

    expect(within(screen.getByTestId('book-slot')).getByRole('button', { name: 'Book' })).toBeInTheDocument()
  })
})
