import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../api.js'
import { API } from '../config/urls.js'
import { AuthContext } from './useAuth.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [initializing, setInitializing] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    try { localStorage.removeItem('medislot-auth') } catch { /* Storage may be disabled. */ }
    apiRequest(API.ME, { signal })
      .then((session) => { if (!signal.aborted) setUser(session.user) })
      .catch(() => { if (!signal.aborted) setUser(null) })
      .finally(() => { if (!signal.aborted) setInitializing(false) })
    return () => controller.abort()
  }, [])

  const expireSession = useCallback(() => setUser(null), [])
  const logout = useCallback(async () => {
    await apiRequest(API.LOGOUT, { method: 'POST' })
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{
      user, role: user?.role, authenticated: !!user, initializing, login: setUser, logout, expireSession,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

