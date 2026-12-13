import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import client, { setUnauthorizedHandler } from './client'
import { getToken, saveSession } from './storage'

function stubResponse(status, data = {}) {
  client.defaults.adapter = async (config) => {
    if (status >= 400) {
      return Promise.reject({ config, response: { status, data } })
    }
    return { data, status, statusText: 'OK', headers: {}, config }
  }
}

describe('api client', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => setUnauthorizedHandler(null))

  it('attaches the saved token as a Bearer token', async () => {
    saveSession('abc123', { id: 1 })
    let sent
    client.defaults.adapter = async (config) => {
      sent = config
      return { data: {}, status: 200, statusText: 'OK', headers: {}, config }
    }

    await client.get('/api/events')

    expect(sent.headers.get('Authorization')).toBe('Bearer abc123')
  })

  it('sends no Authorization header when there is no saved token', async () => {
    let sent
    client.defaults.adapter = async (config) => {
      sent = config
      return { data: {}, status: 200, statusText: 'OK', headers: {}, config }
    }

    await client.get('/api/events')

    expect(sent.headers.get('Authorization')).toBeFalsy()
  })

  it('clears the saved login and notifies the app on a 401 for a logged-in user', async () => {
    saveSession('abc123', { id: 1 })
    const onUnauthorized = vi.fn()
    setUnauthorizedHandler(onUnauthorized)
    stubResponse(401)

    await expect(client.get('/api/events')).rejects.toBeDefined()

    expect(getToken()).toBeNull()
    expect(localStorage.getItem('user')).toBeNull()
    expect(onUnauthorized).toHaveBeenCalledTimes(1)
  })

  it('does not treat a failed login (401 without a saved token) as an expired session', async () => {
    const onUnauthorized = vi.fn()
    setUnauthorizedHandler(onUnauthorized)
    stubResponse(401, { error: 'Invalid email or password' })

    await expect(client.post('/api/auth/login', {})).rejects.toBeDefined()

    expect(onUnauthorized).not.toHaveBeenCalled()
  })
})
