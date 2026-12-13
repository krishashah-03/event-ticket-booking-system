const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const TIME_FORMAT = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

function parts(formatter, date) {
  return Object.fromEntries(formatter.formatToParts(date).map(({ type, value }) => [type, value]))
}

// e.g. "Sun, 20 Dec 2026 · 7:30 PM"
export function formatEventDate(value) {
  const date = new Date(value)
  const d = parts(DATE_FORMAT, date)
  const t = parts(TIME_FORMAT, date)

  return `${d.weekday}, ${d.day} ${d.month} ${d.year} · ${t.hour}:${t.minute} ${t.dayPeriod}`
}

// e.g. "₹1,500" or "₹25.50"
export function formatPrice(value) {
  const amount = Number(value)

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function hasEventStarted(value, now = new Date()) {
  return new Date(value) <= now
}

const BOOKED_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

// e.g. "1 Nov 2026, 10:00 am"
export function formatBookedAt(value) {
  return BOOKED_FORMAT.format(new Date(value))
}
