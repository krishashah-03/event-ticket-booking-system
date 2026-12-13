import { BOOKING_TABS } from '../../utils/bookings'

export default function BookingTabs({ value, onChange }) {
  return (
    <div role="tablist" aria-label="Filter bookings" className="inline-flex rounded-lg bg-slate-200/60 p-1">
      {BOOKING_TABS.map(({ key, label }) => {
        const selected = value === key

        return (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(key)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              selected ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
