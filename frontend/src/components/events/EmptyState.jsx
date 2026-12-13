export default function EmptyState({ filtered, onClear }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
      <p className="text-4xl" aria-hidden="true">
        🎟️
      </p>
      <h2 className="mt-3 text-lg font-semibold text-slate-900">
        {filtered ? 'No events match your filters' : 'No upcoming events'}
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        {filtered ? 'Try changing or clearing your filters.' : 'Check back soon for new events.'}
      </p>
      {filtered && (
        <button
          type="button"
          onClick={onClear}
          className="mt-5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        >
          Clear filters
        </button>
      )}
    </div>
  )
}
