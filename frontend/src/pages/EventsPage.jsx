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

function fetchEvents(filters) {
  return hasActiveFilters(filters) ? searchEvents(buildSearchParams(filters)) : getEvents()
}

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

    fetchEvents(appliedFilters)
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

  // A booking succeeded: show the reduced seat count straight away.
  const handleBooked = (eventId, tickets) => {
    setEvents((current) =>
      current.map((event) =>
        event.id === eventId ? { ...event, available_seats: Math.max(0, event.available_seats - tickets) } : event,
      ),
    )
  }

  // A booking failed (e.g. the seats were taken): re-fetch quietly so the counts are correct.
  const refreshEvents = () => {
    fetchEvents(appliedFilters)
      .then((data) => setEvents(Array.isArray(data) ? data : []))
      .catch((error) => toast.error(getErrorMessages(error).join(' ')))
  }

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
          <EventGrid events={events} loading={loading} onBooked={handleBooked} onBookingFailed={refreshEvents} />
        )}
      </div>
    </PageShell>
  )
}
