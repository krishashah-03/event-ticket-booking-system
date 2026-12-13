import { buttonClasses } from '../../utils/styles'

export default function EventActions({ event, onEdit, onAddSeats, onDelete }) {
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <button type="button" onClick={() => onEdit(event)} className={buttonClasses('secondary', { size: 'sm' })}>
        Edit
      </button>
      <button type="button" onClick={() => onAddSeats(event)} className={buttonClasses('accent', { size: 'sm' })}>
        Add seats
      </button>
      <button type="button" onClick={() => onDelete(event)} className={buttonClasses('dangerOutline', { size: 'sm' })}>
        Delete
      </button>
    </div>
  )
}
