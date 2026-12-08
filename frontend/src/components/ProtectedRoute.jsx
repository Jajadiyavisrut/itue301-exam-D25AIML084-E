import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

export default function ProtectedRoute({ requiredRole }) {
  const { token, role } = useAuth()

  if (!token) return <Navigate to="/" replace />
  if (requiredRole && role !== requiredRole) {
    const destination = role === 'doctor' ? '/doctor' : role === 'patient' ? '/my-appointments' : '/'
    return <Navigate to={destination} replace />
  }

  return <Outlet />
}
