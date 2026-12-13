import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Modal from './Modal'

function renderModal(props = {}) {
  const onClose = vi.fn()
  render(
    <>
      <button>Outside button</button>
      <Modal open title="Confirm booking" onClose={onClose} {...props}>
        <button>First</button>
        <button>Last</button>
      </Modal>
    </>,
  )
  return { onClose }
}

describe('Modal', () => {
  it('renders nothing when closed', () => {
    render(
      <Modal open={false} title="Hidden" onClose={() => {}}>
        <p>content</p>
      </Modal>,
    )

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('is an accessible modal dialog named by its title', () => {
    renderModal()

    const dialog = screen.getByRole('dialog', { name: 'Confirm booking' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
  })

  it('moves focus into the dialog when it opens', () => {
    renderModal()

    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus()
  })

  it('closes on Escape', async () => {
    const user = userEvent.setup()
    const { onClose } = renderModal()

    await user.keyboard('{Escape}')

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes when the backdrop is clicked, but not when the dialog itself is clicked', async () => {
    const user = userEvent.setup()
    const { onClose } = renderModal()

    await user.click(screen.getByRole('dialog'))
    expect(onClose).not.toHaveBeenCalled()

    await user.click(screen.getByTestId('modal-backdrop'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('keeps keyboard focus inside while open (Tab and Shift+Tab wrap around)', async () => {
    const user = userEvent.setup()
    renderModal()
    const first = screen.getByRole('button', { name: 'First' })
    const last = screen.getByRole('button', { name: 'Last' })

    await user.tab()
    expect(last).toHaveFocus()

    await user.tab()
    expect(first).toHaveFocus()

    await user.tab({ shift: true })
    expect(last).toHaveFocus()
  })

  it('does not close on Escape or backdrop click when it is not dismissible', async () => {
    const user = userEvent.setup()
    const { onClose } = renderModal({ dismissible: false })

    await user.keyboard('{Escape}')
    await user.click(screen.getByTestId('modal-backdrop'))

    expect(onClose).not.toHaveBeenCalled()
  })

  it('returns focus to the element that opened it', () => {
    const trigger = document.createElement('button')
    document.body.appendChild(trigger)
    trigger.focus()

    const { unmount } = render(
      <Modal open title="Confirm" onClose={() => {}}>
        <button>Inside</button>
      </Modal>,
    )
    expect(screen.getByRole('button', { name: 'Inside' })).toHaveFocus()

    unmount()

    expect(trigger).toHaveFocus()
    trigger.remove()
  })
})
