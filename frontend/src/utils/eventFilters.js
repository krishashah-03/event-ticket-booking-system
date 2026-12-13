export const EMPTY_FILTERS = {
  name: '',
  venue: '',
  category: '',
  start_date: '',
  end_date: '',
  min_price: '',
  max_price: '',
}

// Query params for GET /api/events/search: only filters that have a value are sent.
export function buildSearchParams(filters) {
  const params = {}

  for (const key of Object.keys(EMPTY_FILTERS)) {
    const value = String(filters[key] ?? '').trim()
    if (value !== '') params[key] = value
  }

  return params
}

export function hasActiveFilters(filters) {
  return Object.keys(buildSearchParams(filters)).length > 0
}
