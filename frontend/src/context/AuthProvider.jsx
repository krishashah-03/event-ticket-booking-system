import { useCallback, useEffect, useMemo, useState } from 'react'
import * as authApi from '../api/auth'
import { setUnauthorizedHandler } from '../api/client'
import { clearSession, getToken, getUser, saveSession, saveUser } from '../api/storage'
import { AuthContext } from './authContext'

export default function AuthProvider({ children }) {
  const [token, setToken] = useState(getToken)
  const [user, setUser] = useState(getUser)
  // A saved token is only trusted once /api/auth/me has confirmed it.
  const [loading, setLoading] = useState(() => Boolean(getToken()))

  const endSession = useCallback(() => {
    clearSession()
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(endSession)
    return () => setUnauthorizedHandler(null)
  }, [endSession])

  useEffect(() => {
    if (!getToken()) return undefined

    let cancelled = false
    authApi
      .me()
      .then((currentUser) => {
        if (cancelled) return
        saveUser(currentUser)
        setUser(currentUser)
      })
      .catch(() => {
        if (!cancelled) endSession()
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [endSession])

  const login = useCallback(async (credentials) => {
    const { token: newToken, user: newUser } = await authApi.login(credentials)
    saveSession(newToken, newUser)
    setToken(newToken)
    setUser(newUser)
    return newUser
  }, [])

  // Registering does not log the user in; they are sent to the login page.
  const register = useCallback((credentials) => authApi.register(credentials), [])

  const value = useMemo(
    () => ({ token, user, loading, isAdmin: user?.role === 'admin', login, register, logout: endSession }),
    [token, user, loading, login, register, endSession],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
