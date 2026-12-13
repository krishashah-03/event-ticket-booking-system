import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import EventForm from './EventForm'

const LOCAL = '2099-01-15T19:30'

async function fillValid(user, overrides = {}) {
  await user.type(screen.getByLabelText('Event code'), 'CON001')
  await user.type(screen.getByLabelText('Name'), 'Rock Fest')
  await user.type(screen.getByLabelText('Venue'), 'Arena')
  await user.selectOptions(screen.getByLabelText('Category'), 'Concert')
  fireEvent.change(screen.getByLabelText('Date and time'), { target: { value: overrides.date ?? LOCAL } })
  await user.type(screen.getByLabelText('Ticket price'), '85')
  await user.type(screen.getByLabelText('Available seats'), '100')
}

describe('EventForm', () => {
  it('offers the four categories', () => {
    render(<EventForm onSubmit={vi.fn()} onCancel={vi.fn()} />)

    const options = screen.getAllByRole('option').map((o) => o.textContent)
    expect(options).toEqual(expect.arrayContaining(['Concert', 'Conference', 'Sports', 'Theatre']))
  })

  it('shows a message under every empty field and does not submit', async () => {
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    render(<EventForm onSubmit={onSubmit} onCancel={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: 'Create event' }))

    expect(screen.getByText('Event code is required')).toBeInTheDocument()
    expect(screen.getByText('Name is required')).toBeInTheDocument()
    expect(screen.getByText('Venue is required')).toBeInTheDocument()
    expect(screen.getByText('Category is required')).toBeInTheDocument()
    expect(screen.getByText('Date and time is required')).toBeInTheDocument()
    expect(screen.getByText('Price is required')).toBeInTheDocument()
    expect(screen.getByText('Seats is required')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('rejects a negative price, fractional seats and a past date on create', async () => {
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    render(<EventForm onSubmit={onSubmit} onCancel={vi.fn()} />)
    await fillValid(user, { date: '2020-01-01T10:00' })
    await user.clear(screen.getByLabelText('Ticket price'))
    await user.type(screen.getByLabelText('Ticket price'), '-5')
    await user.clear(screen.getByLabelText('Available seats'))
    await user.type(screen.getByLabelText('Available seats'), '2.5')

    await user.click(screen.getByRole('button', { name: 'Create event' }))

    expect(screen.getByText('Price must be 0 or more')).toBeInTheDocument()
    expect(screen.getByText('Seats must be a whole number of 0 or more')).toBeInTheDocument()
    expect(screen.getByText('Date must be in the future')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('sends the right payload for create', async () => {
    const onSubmit = vi.fn().mockResolvedValue({})
    const user = userEvent.setup()
    render(<EventForm onSubmit={onSubmit} onCancel={vi.fn()} />)
    await fillValid(user)

    await user.click(screen.getByRole('button', { name: 'Create event' }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit).toHaveBeenCalledWith({
      event_code: 'CON001',
      name: 'Rock Fest',
      venue: 'Arena',
      category: 'Concert',
      event_date_time: new Date(LOCAL).toISOString(),
      ticket_price: 85,
      available_seats: 100,
    })
  })

  describe('editing', () => {
    const iso = new Date(2026, 11, 20, 19, 30).toISOString()
    const event = {
      id: 7,
      event_code: 'THR001',
      name: 'Hamlet',
      venue: 'Playhouse',
      category: 'Theatre',
      event_date_time: iso,
      ticket_price: '40.0',
      available_seats: 12,
    }

    it('is pre-filled, with the date shown in local time', () => {
      render(<EventForm event={event} onSubmit={vi.fn()} onCancel={vi.fn()} />)

      expect(screen.getByLabelText('Event code')).toHaveValue('THR001')
      expect(screen.getByLabelText('Name')).toHaveValue('Hamlet')
      expect(screen.getByLabelText('Venue')).toHaveValue('Playhouse')
      expect(screen.getByLabelText('Category')).toHaveValue('Theatre')
      expect(screen.getByLabelText('Date and time')).toHaveValue('2026-12-20T19:30')
      expect(screen.getByLabelText('Ticket price')).toHaveValue(40)
      expect(screen.getByLabelText('Available seats')).toHaveValue(12)
      expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument()
    })

    it('sends the edited payload, and allows a past date', async () => {
      const onSubmit = vi.fn().mockResolvedValue({})
      const user = userEvent.setup()
      render(<EventForm event={{ ...event, event_date_time: new Date(2020, 0, 1, 10, 0).toISOString() }} onSubmit={onSubmit} onCancel={vi.fn()} />)

      await user.clear(screen.getByLabelText('Name'))
      await user.type(screen.getByLabelText('Name'), 'Hamlet Reloaded')
      await user.click(screen.getByRole('button', { name: 'Save changes' }))

      await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
      expect(onSubmit).toHaveBeenCalledWith({
        event_code: 'THR001',
        name: 'Hamlet Reloaded',
        venue: 'Playhouse',
        category: 'Theatre',
        event_date_time: new Date(2020, 0, 1, 10, 0).toISOString(),
        ticket_price: 40,
        available_seats: 12,
      })
    })
  })

  it('shows server errors from the errors array inside the form and stays open', async () => {
    const onSubmit = vi.fn().mockRejectedValue({ response: { data: { errors: ['Event code has already been taken', 'Name is too short'] } } })
    const user = userEvent.setup()
    render(<EventForm onSubmit={onSubmit} onCancel={vi.fn()} />)
    await fillValid(user)

    await user.click(screen.getByRole('button', { name: 'Create event' }))

    expect(await screen.findByText('Event code has already been taken')).toBeInTheDocument()
    expect(screen.getByText('Name is too short')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Create event' })).toBeEnabled()
  })

  it('disables the button while saving so it cannot be double submitted', async () => {
    let finish
    const onSubmit = vi.fn(() => new Promise((resolve) => (finish = resolve)))
    const user = userEvent.setup()
    render(<EventForm onSubmit={onSubmit} onCancel={vi.fn()} />)
    await fillValid(user)

    await user.click(screen.getByRole('button', { name: 'Create event' }))

    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled()
    finish({})
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
  })

  it('calls onCancel', async () => {
    const onCancel = vi.fn()
    const user = userEvent.setup()
    render(<EventForm onSubmit={vi.fn()} onCancel={onCancel} />)

    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(onCancel).toHaveBeenCalled()
  })
})
