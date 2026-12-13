const base =
  'rounded-lg border px-3 py-1.5 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500'

export default function EventActions({ event, onEdit, onAddSeats, onDelete }) {
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <button type="button" onClick={() => onEdit(event)} className={`${base} border-slate-300 text-slate-700 hover:bg-slate-50`}>
        Edit
      </button>
      <button type="button" onClick={() => onAddSeats(event)} className={`${base} border-indigo-200 text-indigo-700 hover:bg-indigo-50`}>
        Add seats
      </button>
      <button type="button" onClick={() => onDelete(event)} className={`${base} border-red-200 text-red-600 hover:bg-red-50`}>
        Delete
      </button>
    </div>
  )
}
