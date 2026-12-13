import EventCard from './EventCard'
import EventCardSkeleton from './EventCardSkeleton'

const GRID_CLASSES = 'grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'

export default function EventGrid({ events, loading, onBooked, onBookingFailed }) {
  if (loading) {
    return (
      <div className={GRID_CLASSES} aria-busy="true" aria-label="Loading events">
        {Array.from({ length: 6 }, (_, index) => (
          <EventCardSkeleton key={index} />
        ))}
      </div>
    )
  }

  return (
    <div className={GRID_CLASSES}>
      {events.map((event) => (
        <EventCard key={event.id} event={event} onBooked={onBooked} onBookingFailed={onBookingFailed} />
      ))}
    </div>
  )
}
