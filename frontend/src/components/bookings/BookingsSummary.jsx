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

export default function BookingsSummary({ activeCount, ticketsHeld }) {
  return (
    <div className="grid max-w-md grid-cols-2 gap-3">
      <Stat label="Active bookings" value={activeCount} testId="summary-active" />
      <Stat label="Tickets held" value={ticketsHeld} testId="summary-tickets" />
    </div>
  )
}
