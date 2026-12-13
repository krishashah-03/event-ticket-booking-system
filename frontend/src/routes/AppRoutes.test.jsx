import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '../api/auth'
import { saveSession } from '../api/storage'
import AuthProvider from '../context/AuthProvider'
import AppRoutes from './AppRoutes'

vi.mock('../api/auth')

const regularUser = { id: 1, email_address: 'user@example.com', role: 'user' }
const adminUser = { id: 2, email_address: 'admin@example.com', role: 'admin' }

function renderAt(path, user) {
  if (user) {
    saveSession('saved-token', user)
    authApi.me.mockResolvedValue(user)
  }

  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  )
}

const heading = (name) => screen.findByRole('heading', { name })

describe('AppRoutes', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetAllMocks()
  })

  describe('unknown routes', () => {
    it.each([
      ['logged out', undefined],
      ['a regular user', regularUser],
    ])('shows a 404 page with a way back to Events for %s', async (_label, user) => {
      renderAt('/no/such/page', user)

      expect(await heading(/page not found/i)).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Back to Events' })).toHaveAttribute('href', '/events')
    })
  })

  describe('when logged out', () => {
    it.each(['/events', '/bookings', '/admin'])('redirects %s to the login page', async (path) => {
      renderAt(path)

      expect(await heading(/sign in/i)).toBeInTheDocument()
    })

    it('redirects the root path to the login page', async () => {
      renderAt('/')

      expect(await heading(/sign in/i)).toBeInTheDocument()
    })

    it('shows the login and register pages', async () => {
      renderAt('/register')

      expect(await heading(/create your account/i)).toBeInTheDocument()
    })
  })

  describe('when logged in as a regular user', () => {
    it('shows the events and bookings pages', async () => {
      renderAt('/events', regularUser)
      expect(await heading(/^events$/i)).toBeInTheDocument()
    })

    it('shows the bookings page', async () => {
      renderAt('/bookings', regularUser)
      expect(await heading(/my bookings/i)).toBeInTheDocument()
    })

    it('redirects /admin to the events page', async () => {
      renderAt('/admin', regularUser)
      expect(await heading(/^events$/i)).toBeInTheDocument()
    })

    it.each(['/login', '/register', '/'])('redirects %s to the events page', async (path) => {
      renderAt(path, regularUser)
      expect(await heading(/^events$/i)).toBeInTheDocument()
    })
  })

  describe('when logged in as an admin', () => {
    it('shows the admin page', async () => {
      renderAt('/admin', adminUser)
      expect(await heading(/admin/i)).toBeInTheDocument()
    })
  })

  describe('when the saved token is no longer valid', () => {
    it('clears the saved login and sends the user to the login page', async () => {
      saveSession('expired-token', regularUser)
      authApi.me.mockRejectedValue({ response: { status: 401 } })

      render(
        <MemoryRouter initialEntries={['/events']}>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </MemoryRouter>,
      )

      expect(await heading(/sign in/i)).toBeInTheDocument()
      expect(localStorage.getItem('token')).toBeNull()
    })
  })
})
