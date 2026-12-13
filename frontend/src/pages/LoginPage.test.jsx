import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '../api/auth'
import AuthProvider from '../context/AuthProvider'
import LoginPage from './LoginPage'

vi.mock('../api/auth')

const credentials = { email_address: 'jane@example.com', password: 'secret1' }
const loggedInUser = { id: 1, email_address: 'jane@example.com', role: 'user' }

function renderLogin() {
  render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<h1>Register page</h1>} />
          <Route path="/events" element={<h1>Events page</h1>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

async function fillAndSubmit(user, { email = credentials.email_address, password = credentials.password } = {}) {
  if (email) await user.type(screen.getByLabelText(/email/i), email)
  if (password) await user.type(screen.getByLabelText(/password/i), password)
  await user.click(screen.getByRole('button', { name: /sign in/i }))
}

describe('LoginPage', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetAllMocks()
  })

  it('has labelled email and password fields and a link to register', () => {
    renderLogin()

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /register/i })).toHaveAttribute('href', '/register')
  })

  it('shows validation errors and does not call the API when the form is empty', async () => {
    const user = userEvent.setup()
    renderLogin()

    await fillAndSubmit(user, { email: '', password: '' })

    expect(screen.getByText(/enter a valid email address/i)).toBeInTheDocument()
    expect(screen.getByText(/password must be at least 6 characters/i)).toBeInTheDocument()
    expect(authApi.login).not.toHaveBeenCalled()
  })

  it('rejects an invalid email address', async () => {
    const user = userEvent.setup()
    renderLogin()

    await fillAndSubmit(user, { email: 'not-an-email' })

    expect(screen.getByText(/enter a valid email address/i)).toBeInTheDocument()
    expect(authApi.login).not.toHaveBeenCalled()
  })

  it('rejects a password shorter than 6 characters', async () => {
    const user = userEvent.setup()
    renderLogin()

    await fillAndSubmit(user, { password: '12345' })

    expect(screen.getByText(/password must be at least 6 characters/i)).toBeInTheDocument()
    expect(authApi.login).not.toHaveBeenCalled()
  })

  it('calls the login API, saves the session and goes to the events page', async () => {
    authApi.login.mockResolvedValue({ token: 'abc123', user: loggedInUser })
    const user = userEvent.setup()
    renderLogin()

    await fillAndSubmit(user)

    expect(authApi.login).toHaveBeenCalledWith(credentials)
    expect(await screen.findByRole('heading', { name: /events page/i })).toBeInTheDocument()
    expect(localStorage.getItem('token')).toBe('abc123')
    expect(JSON.parse(localStorage.getItem('user'))).toEqual(loggedInUser)
  })

  it('shows a single error string returned by the API', async () => {
    authApi.login.mockRejectedValue({ response: { data: { error: 'Invalid email or password' } } })
    const user = userEvent.setup()
    renderLogin()

    await fillAndSubmit(user)

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password')
  })

  it('shows every message when the API returns an errors array', async () => {
    authApi.login.mockRejectedValue({ response: { data: { errors: ['First problem', 'Second problem'] } } })
    const user = userEvent.setup()
    renderLogin()

    await fillAndSubmit(user)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('First problem')
    expect(alert).toHaveTextContent('Second problem')
  })

  it('disables the button and shows a loading label while signing in', async () => {
    authApi.login.mockReturnValue(new Promise(() => {}))
    const user = userEvent.setup()
    renderLogin()

    await fillAndSubmit(user)

    expect(screen.getByRole('button', { name: /signing in/i })).toBeDisabled()
  })
})
