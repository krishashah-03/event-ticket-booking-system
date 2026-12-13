import { Navigate, Outlet } from 'react-router-dom'
import LoadingScreen from '../components/LoadingScreen'
import useAuth from '../context/useAuth'

// Requires a logged-in user; pass `role` to also require that role (others go to /events).
export default function ProtectedRoute({ role }) {
  const { user, loading } = useAuth()

  if (loading) return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to="/events" replace />

  return <Outlet />
}
