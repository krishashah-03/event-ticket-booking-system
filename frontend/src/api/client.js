import axios from 'axios'
import { clearSession, getToken } from './storage'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  headers: { 'Content-Type': 'application/json' },
})

let unauthorizedHandler = null

// The auth context registers a handler so a 401 can update the UI without a page reload.
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

client.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

client.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only an expired/invalid session counts; a failed login has no token attached.
    const hadToken = Boolean(error.config?.headers?.Authorization)

    if (error.response?.status === 401 && hadToken) {
      clearSession()
      if (unauthorizedHandler) {
        unauthorizedHandler()
      } else if (window.location.pathname !== '/login') {
        window.location.assign('/login')
      }
    }

    return Promise.reject(error)
  },
)

export default client
