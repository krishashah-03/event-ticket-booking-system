import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '../api/auth'
import AuthProvider from '../context/AuthProvider'
import RegisterPage from './RegisterPage'

vi.mock('../api/auth')

function renderRegister() {
  render(
    <MemoryRouter initialEntries={['/register']}>
      <AuthProvider>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<h1>Login page</h1>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('RegisterPage', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetAllMocks()
  })

  it('validates the form before calling the API', async () => {
    const user = userEvent.setup()
    renderRegister()

    await user.click(screen.getByRole('button', { name: /create account/i }))

    expect(screen.getByText(/enter a valid email address/i)).toBeInTheDocument()
    expect(screen.getByText(/password must be at least 6 characters/i)).toBeInTheDocument()
    expect(authApi.register).not.toHaveBeenCalled()
  })

  it('registers and sends the user to the login page without logging them in', async () => {
    authApi.register.mockResolvedValue({ token: 'abc', user: { id: 1 } })
    const user = userEvent.setup()
    renderRegister()

    await user.type(screen.getByLabelText(/email/i), 'new@example.com')
    await user.type(screen.getByLabelText(/password/i), 'secret1')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    expect(authApi.register).toHaveBeenCalledWith({ email_address: 'new@example.com', password: 'secret1' })
    expect(await screen.findByRole('heading', { name: /login page/i })).toBeInTheDocument()
    expect(localStorage.getItem('token')).toBeNull()
  })

  it('shows API errors', async () => {
    authApi.register.mockRejectedValue({ response: { data: { errors: ['Email address has already been taken'] } } })
    const user = userEvent.setup()
    renderRegister()

    await user.type(screen.getByLabelText(/email/i), 'new@example.com')
    await user.type(screen.getByLabelText(/password/i), 'secret1')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Email address has already been taken')
  })
})
