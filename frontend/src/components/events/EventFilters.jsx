import { useState } from 'react'
import { hasActiveFilters } from '../../utils/eventFilters'

const CATEGORIES = [
  { value: 'concert', label: 'Concert' },
  { value: 'conference', label: 'Conference' },
  { value: 'sports', label: 'Sports' },
  { value: 'theatre', label: 'Theatre' },
]

const inputClasses =
  'mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500'

function Field({ id, label, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
    </div>
  )
}

export default function EventFilters({ filters, onChange, onClear }) {
  // On mobile the filters sit behind a toggle; from the md breakpoint up they are always visible.
  const [open, setOpen] = useState(false)

  const handleChange = (event) => {
    onChange({ ...filters, [event.target.name]: event.target.value })
  }

  const textInput = (name, id, type = 'text', extra = {}) => (
    <input id={id} name={name} type={type} value={filters[name]} onChange={handleChange} className={inputClasses} {...extra} />
  )

  return (
    <section aria-label="Search and filter events" className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <div className="flex items-center justify-between md:hidden">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="event-filters-panel"
          onClick={() => setOpen((current) => !current)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          Filters
        </button>
        {hasActiveFilters(filters) && <span className="text-xs text-indigo-600">Filters applied</span>}
      </div>

      <div
        id="event-filters-panel"
        className={`${open ? 'grid' : 'hidden'} mt-4 grid-cols-1 gap-4 sm:grid-cols-2 md:mt-0 md:grid lg:grid-cols-4`}
      >
        <Field id="filter-name" label="Search by name">
          {textInput('name', 'filter-name', 'search', { placeholder: 'e.g. Rock Festival' })}
        </Field>
        <Field id="filter-venue" label="Venue">
          {textInput('venue', 'filter-venue', 'text', { placeholder: 'e.g. Arena' })}
        </Field>
        <Field id="filter-category" label="Category">
          <select id="filter-category" name="category" value={filters.category} onChange={handleChange} className={inputClasses}>
            <option value="">All categories</option>
            {CATEGORIES.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </Field>
        <Field id="filter-start-date" label="From date">
          {textInput('start_date', 'filter-start-date', 'date')}
        </Field>
        <Field id="filter-end-date" label="To date">
          {textInput('end_date', 'filter-end-date', 'date')}
        </Field>
        <Field id="filter-min-price" label="Min price">
          {textInput('min_price', 'filter-min-price', 'number', { min: 0, inputMode: 'numeric', placeholder: '₹0' })}
        </Field>
        <Field id="filter-max-price" label="Max price">
          {textInput('max_price', 'filter-max-price', 'number', { min: 0, inputMode: 'numeric', placeholder: 'Any' })}
        </Field>
        <div className="flex items-end">
          <button
            type="button"
            onClick={onClear}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Clear filters
          </button>
        </div>
      </div>
    </section>
  )
}
