import Modal from '../Modal'
import EventForm from './EventForm'

// `event` null = create, an event = edit. Rendered open whenever `open` is true.
export default function EventFormModal({ open, event, onSubmit, onClose }) {
  return (
    <Modal open={open} title={event ? 'Edit event' : 'New event'} onClose={onClose} size="lg">
      <EventForm event={event} onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  )
}
