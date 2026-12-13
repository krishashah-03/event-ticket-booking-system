import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from './api/auth'
import { saveSession } from './api/storage'
import App from './App.jsx'
import AuthProvider from './context/AuthProvider'

vi.mock('./api/auth')

function renderApp(path, user) {
  if (user) {
    saveSession('saved-token', user)
    authApi.me.mockResolvedValue(user)
  }

  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetAllMocks()
  })

  it('shows the login page and no navbar when logged out', async () => {
    renderApp('/')

    expect(await screen.findByRole('heading', { name: /sign in/i })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: /main/i })).not.toBeInTheDocument()
  })

  it('shows a footer on every page', async () => {
    renderApp('/events', { id: 1, email_address: 'user@example.com', role: 'user' })

    expect(await screen.findByRole('contentinfo')).toHaveTextContent(/EventHub/)
  })

  it('sets the document title from the page heading', async () => {
    renderApp('/events', { id: 1, email_address: 'user@example.com', role: 'user' })

    await screen.findByRole('heading', { name: /^events$/i })
    expect(document.title).toBe('Events · EventHub')
  })

  it('shows the navbar for a regular user without the Admin link', async () => {
    renderApp('/events', { id: 1, email_address: 'user@example.com', role: 'user' })

    const nav = await screen.findByRole('navigation', { name: /main/i })
    expect(nav).toHaveTextContent('EventHub')
    expect(nav).toHaveTextContent('user@example.com')
    expect(nav).toHaveTextContent('user')
    expect(screen.getByRole('link', { name: 'Events' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'My Bookings' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument()
  })

  it('shows the Admin link for an admin', async () => {
    renderApp('/events', { id: 2, email_address: 'admin@example.com', role: 'admin' })

    expect(await screen.findByRole('link', { name: 'Admin' })).toBeInTheDocument()
  })

  it('logs out and returns to the login page', async () => {
    const user = userEvent.setup()
    renderApp('/events', { id: 1, email_address: 'user@example.com', role: 'user' })

    await user.click((await screen.findAllByRole('button', { name: /logout/i }))[0])

    expect(await screen.findByRole('heading', { name: /sign in/i })).toBeInTheDocument()
    expect(localStorage.getItem('token')).toBeNull()
  })

  it('opens the hamburger menu on mobile', async () => {
    const user = userEvent.setup()
    renderApp('/events', { id: 1, email_address: 'user@example.com', role: 'user' })

    const toggle = await screen.findByRole('button', { name: /toggle menu/i })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(document.getElementById('mobile-menu')).toBeInTheDocument()
  })
})
