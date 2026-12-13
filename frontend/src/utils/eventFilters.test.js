import { describe, expect, it } from 'vitest'
import { EMPTY_FILTERS, buildSearchParams, hasActiveFilters } from './eventFilters'

describe('buildSearchParams', () => {
  it('returns an empty object when no filters are set', () => {
    expect(buildSearchParams(EMPTY_FILTERS)).toEqual({})
  })

  it('maps every filter to the matching query param', () => {
    const params = buildSearchParams({
      name: 'rock',
      venue: 'Arena',
      category: 'concert',
      start_date: '2026-12-01',
      end_date: '2026-12-31',
      min_price: '100',
      max_price: '500',
    })

    expect(params).toEqual({
      name: 'rock',
      venue: 'Arena',
      category: 'concert',
      start_date: '2026-12-01',
      end_date: '2026-12-31',
      min_price: '100',
      max_price: '500',
    })
  })

  it('includes only the filters that have a value', () => {
    expect(buildSearchParams({ ...EMPTY_FILTERS, name: 'rock', max_price: '500' })).toEqual({
      name: 'rock',
      max_price: '500',
    })
  })

  it('trims text and ignores blank values', () => {
    expect(buildSearchParams({ ...EMPTY_FILTERS, name: '  rock  ', venue: '   ' })).toEqual({ name: 'rock' })
  })

  it('keeps a min price of 0', () => {
    expect(buildSearchParams({ ...EMPTY_FILTERS, min_price: '0' })).toEqual({ min_price: '0' })
  })
})

describe('hasActiveFilters', () => {
  it('is false when nothing is set or only blanks are entered', () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false)
    expect(hasActiveFilters({ ...EMPTY_FILTERS, name: '   ' })).toBe(false)
  })

  it('is true when any filter has a value', () => {
    expect(hasActiveFilters({ ...EMPTY_FILTERS, category: 'sports' })).toBe(true)
  })
})
