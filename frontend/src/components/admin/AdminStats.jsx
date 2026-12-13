function Stat({ label, value, testId }) {
  return (
    <div className="rounded-xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200">
      <p className="text-xs text-slate-500">{label}</p>
      <p data-testid={testId} className="text-2xl font-semibold text-slate-900">
        {value}
      </p>
    </div>
  )
}

export default function AdminStats({ events }) {
  const seats = events.reduce((sum, event) => sum + event.available_seats, 0)
  const soldOut = events.filter((event) => event.available_seats === 0).length

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <Stat label="Upcoming events" value={events.length} testId="stat-events" />
      <Stat label="Seats available" value={seats} testId="stat-seats" />
      <Stat label="Sold out" value={soldOut} testId="stat-soldout" />
    </div>
  )
}
