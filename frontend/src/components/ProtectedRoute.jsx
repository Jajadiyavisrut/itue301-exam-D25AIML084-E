import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { ROLE_HOME, ROLE_LOGIN, ROUTES } from '../config/urls.js'

export default function ProtectedRoute({ requiredRole }) {
  const { authenticated, initializing, role } = useAuth()
  if (initializing) return <p className="notice" role="status">Restoring your session…</p>
  if (!authenticated) return <Navigate to={ROLE_LOGIN[requiredRole] ?? ROUTES.LOGIN} replace />
  if (requiredRole && role !== requiredRole) {
    return <Navigate to={ROLE_HOME[role] ?? ROUTES.LOGIN} replace />
  }

  return <Outlet />
}
