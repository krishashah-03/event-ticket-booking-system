import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

// Reusable accessible modal: closes on Escape / backdrop click (unless `dismissible` is false),
// keeps keyboard focus inside while open, and returns focus to the opener when it closes.
const SIZES = { md: 'sm:max-w-md', lg: 'sm:max-w-2xl' }

export default function Modal({ open, title, onClose, dismissible = true, size = 'md', children }) {
  const panelRef = useRef(null)
  const titleId = useId()

  useEffect(() => {
    if (!open) return undefined

    const previouslyFocused = document.activeElement
    const panel = panelRef.current
    const [first] = panel.querySelectorAll(FOCUSABLE)
    ;(first ?? panel).focus()

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus?.()
    }
  }, [open])

  if (!open) return null

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      if (dismissible) {
        event.stopPropagation()
        onClose()
      }
      return
    }

    if (event.key !== 'Tab') return

    const panel = panelRef.current
    const focusable = Array.from(panel.querySelectorAll(FOCUSABLE))
    if (focusable.length === 0) {
      event.preventDefault()
      panel.focus()
      return
    }

    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    const active = document.activeElement

    if (!panel.contains(active) || (event.shiftKey && (active === first || active === panel))) {
      event.preventDefault()
      ;(event.shiftKey ? last : first).focus()
    } else if (!event.shiftKey && active === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const handleBackdropMouseDown = (event) => {
    if (dismissible && event.target === event.currentTarget) onClose()
  }

  return createPortal(
    <div
      data-testid="modal-backdrop"
      onMouseDown={handleBackdropMouseDown}
      onKeyDown={handleKeyDown}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl focus:outline-none ${SIZES[size]} sm:rounded-2xl`}
      >
        <h2 id={titleId} className="text-lg font-semibold text-slate-900">
          {title}
        </h2>
        <div className="mt-4">{children}</div>
      </div>
    </div>,
    document.body,
  )
}
