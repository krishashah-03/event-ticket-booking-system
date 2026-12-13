const stepperClasses =
  'flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-lg text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent'

export default function QuantityPicker({ value, max, onChange, disabled }) {
  return (
    <div role="group" aria-label="Number of tickets" className="flex items-center gap-2">
      <button
        type="button"
        aria-label="Decrease tickets"
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
        className={stepperClasses}
      >
        −
      </button>
      <span data-testid="quantity-value" aria-live="polite" className="w-6 text-center font-medium text-slate-900">
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase tickets"
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
        className={stepperClasses}
      >
        +
      </button>
    </div>
  )
}
