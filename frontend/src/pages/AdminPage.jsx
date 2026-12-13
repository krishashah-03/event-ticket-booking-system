import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { addSeats, createEvent, deleteEvent, getEvents, updateEvent } from '../api/events'
import AddSeatsModal from '../components/admin/AddSeatsModal'
import AdminEventCard from '../components/admin/AdminEventCard'
import AdminEventsTable from '../components/admin/AdminEventsTable'
import AdminStats from '../components/admin/AdminStats'
import DeleteEventModal from '../components/admin/DeleteEventModal'
import EventFormModal from '../components/admin/EventFormModal'
import EventCardSkeleton from '../components/events/EventCardSkeleton'
import PageShell from '../components/PageShell'
import useMediaQuery from '../hooks/useMediaQuery'
import { getErrorMessages } from '../utils/errors'

const byDate = (a, b) => new Date(a.event_date_time) - new Date(b.event_date_time)

export default function AdminPage() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  // `form`: null (closed) | { event: null } (create) | { event } (edit)
  const [form, setForm] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [seatsTarget, setSeatsTarget] = useState(null)
  const isDesktop = useMediaQuery('(min-width: 768px)')

  useEffect(() => {
    let cancelled = false

    getEvents()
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
  }, [])

  // Errors propagate to the form, which shows them inline.
  const saveEvent = async (payload) => {
    const editing = form?.event
    if (editing) {
      const updated = await updateEvent(editing.id, payload)
      setEvents((current) => current.map((item) => (item.id === editing.id ? { ...item, ...payload, ...updated } : item)).sort(byDate))
      toast.success('Event updated.')
    } else {
      const created = await createEvent(payload)
      setEvents((current) => [...current, created].sort(byDate))
      toast.success('Event created.')
    }
    setForm(null)
  }

  // Failures (e.g. 422 because of bookings) are toasted and the event stays in the table.
  const removeEvent = async (event) => {
    try {
      await deleteEvent(event.id)
      setEvents((current) => current.filter((item) => item.id !== event.id))
      toast.success(`"${event.name}" deleted.`)
    } catch (error) {
      toast.error(getErrorMessages(error).join(' '))
    }
    setDeleteTarget(null)
  }

  const addEventSeats = async (event, seats) => {
    const updated = await addSeats(event.id, seats)
    const available = typeof updated?.available_seats === 'number' ? updated.available_seats : event.available_seats + seats
    setEvents((current) => current.map((item) => (item.id === event.id ? { ...item, available_seats: available } : item)))
    toast.success(`Added ${seats} ${seats === 1 ? 'seat' : 'seats'} to "${event.name}".`)
    setSeatsTarget(null)
  }

  const query = search.trim().toLowerCase()
  const visible = query
    ? events.filter((event) => event.name.toLowerCase().includes(query) || event.event_code.toLowerCase().includes(query))
    : events
  const actions = { onEdit: (event) => setForm({ event }), onAddSeats: setSeatsTarget, onDelete: setDeleteTarget }

  const renderList = () => {
    if (loading) {
      return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((key) => (
            <EventCardSkeleton key={key} />
          ))}
        </div>
      )
    }
    if (visible.length === 0) {
      return (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <h2 className="text-lg font-semibold text-slate-900">{events.length === 0 ? 'No upcoming events' : 'No events match your search'}</h2>
          <p className="mt-1 text-sm text-slate-600">
            {events.length === 0 ? 'Create your first event with the New Event button.' : 'Try a different name or code.'}
          </p>
        </div>
      )
    }
    if (isDesktop) return <AdminEventsTable events={visible} {...actions} />

    return (
      <div className="grid gap-4">
        {visible.map((event) => (
          <AdminEventCard key={event.id} event={event} {...actions} />
        ))}
      </div>
    )
  }

  return (
    <PageShell title="Admin" subtitle="Manage upcoming events.">
      <div className="space-y-6">
        <AdminStats events={events} />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="sm:w-80">
            <label htmlFor="admin-search" className="sr-only">
              Search events
            </label>
            <input
              id="admin-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or code"
              className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            />
          </div>
          <button
            type="button"
            onClick={() => setForm({ event: null })}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            New Event
          </button>
        </div>

        {renderList()}
      </div>

      <EventFormModal open={form !== null} event={form?.event ?? null} onSubmit={saveEvent} onClose={() => setForm(null)} />
      <DeleteEventModal event={deleteTarget} onConfirm={removeEvent} onClose={() => setDeleteTarget(null)} />
      <AddSeatsModal event={seatsTarget} onSubmit={addEventSeats} onClose={() => setSeatsTarget(null)} />
    </PageShell>
  )
}
