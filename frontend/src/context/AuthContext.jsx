import { useCallback, useState } from 'react'
import { AuthContext } from './useAuth.js'

const storageKey = 'medislot-auth'
const signedOut = { user: null, token: null, role: null }

function readAuth() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    return saved?.token ? saved : signedOut
  } catch {
    return signedOut
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readAuth)

  function login({ user, token, role }) {
    const session = { user, token, role }
    localStorage.setItem(storageKey, JSON.stringify(session))
    setAuth(session)
  }

  const logout = useCallback(() => {
    localStorage.removeItem(storageKey)
    setAuth(signedOut)
  }, [])

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

