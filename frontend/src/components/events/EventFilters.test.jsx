import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { EMPTY_FILTERS } from '../../utils/eventFilters'
import EventFilters from './EventFilters'

function renderFilters(props = {}) {
  const onChange = vi.fn()
  const onClear = vi.fn()
  render(<EventFilters filters={EMPTY_FILTERS} onChange={onChange} onClear={onClear} {...props} />)
  return { onChange, onClear }
}

describe('EventFilters', () => {
  it('has a labelled control for every filter', () => {
    renderFilters()

    for (const label of ['Search by name', 'Venue', 'Category', 'From date', 'To date', 'Min price', 'Max price']) {
      expect(screen.getByLabelText(label)).toBeInTheDocument()
    }
  })

  it('offers all categories plus the four event categories', () => {
    renderFilters()

    const options = screen.getAllByRole('option').map((option) => option.textContent)
    expect(options).toEqual(['All categories', 'Concert', 'Conference', 'Sports', 'Theatre'])
  })

  it('reports a changed text filter', async () => {
    const user = userEvent.setup()
    const { onChange } = renderFilters()

    await user.type(screen.getByLabelText('Venue'), 'A')

    expect(onChange).toHaveBeenLastCalledWith({ ...EMPTY_FILTERS, venue: 'A' })
  })

  it('reports a chosen category, date and price', async () => {
    const user = userEvent.setup()
    const { onChange } = renderFilters()

    await user.selectOptions(screen.getByLabelText('Category'), 'sports')
    expect(onChange).toHaveBeenLastCalledWith({ ...EMPTY_FILTERS, category: 'sports' })

    fireEvent.change(screen.getByLabelText('From date'), { target: { value: '2026-12-01' } })
    expect(onChange).toHaveBeenLastCalledWith({ ...EMPTY_FILTERS, start_date: '2026-12-01' })

    fireEvent.change(screen.getByLabelText('Max price'), { target: { value: '500' } })
    expect(onChange).toHaveBeenLastCalledWith({ ...EMPTY_FILTERS, max_price: '500' })
  })

  it('clears the filters', async () => {
    const user = userEvent.setup()
    const { onClear } = renderFilters({ filters: { ...EMPTY_FILTERS, name: 'rock' } })

    await user.click(screen.getByRole('button', { name: /clear filters/i }))

    expect(onClear).toHaveBeenCalledTimes(1)
  })

  it('has a Filters toggle for mobile', async () => {
    const user = userEvent.setup()
    renderFilters()

    const toggle = screen.getByRole('button', { name: /^filters$/i })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
  })
})
