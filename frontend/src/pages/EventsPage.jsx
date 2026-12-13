import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { getEvents, searchEvents } from '../api/events'
import EmptyState from '../components/events/EmptyState'
import EventFilters from '../components/events/EventFilters'
import EventGrid from '../components/events/EventGrid'
import PageShell from '../components/PageShell'
import { EMPTY_FILTERS, buildSearchParams, hasActiveFilters } from '../utils/eventFilters'
import { getErrorMessages } from '../utils/errors'

const DEBOUNCE_MS = 400

export default function EventsPage() {
  // `filters` follows every keystroke; `appliedFilters` is what the API is actually called with.
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS)
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (filters === appliedFilters) return undefined

    const timer = setTimeout(() => {
      setAppliedFilters(filters)
      setLoading(true)
    }, DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [filters, appliedFilters])

  useEffect(() => {
    let cancelled = false

    const request = hasActiveFilters(appliedFilters)
      ? searchEvents(buildSearchParams(appliedFilters))
      : getEvents()

    request
      .then((data) => {
        if (!cancelled) setEvents(Array.isArray(data) ? data : [])
      })
      .catch((error) => {
        if (!cancelled) toast.error(getErrorMessages(error).join(' '))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [appliedFilters])

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS)
    setAppliedFilters(EMPTY_FILTERS)
    setLoading(true)
  }

  return (
    <PageShell title="Events" subtitle="Discover upcoming concerts, conferences, sports and theatre near you.">
      <div className="space-y-6">
        <EventFilters filters={filters} onChange={setFilters} onClear={clearFilters} />

        {!loading && events.length === 0 ? (
          <EmptyState filtered={hasActiveFilters(appliedFilters)} onClear={clearFilters} />
        ) : (
          <EventGrid events={events} loading={loading} />
        )}
      </div>
    </PageShell>
  )
}
