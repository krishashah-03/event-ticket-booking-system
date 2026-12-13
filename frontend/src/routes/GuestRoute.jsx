import { Navigate, Outlet } from 'react-router-dom'
import LoadingScreen from '../components/LoadingScreen'
import useAuth from '../context/useAuth'

// Only for logged-out users (login and register).
export default function GuestRoute() {
  const { user, loading } = useAuth()

  if (loading) return <LoadingScreen />
  if (user) return <Navigate to="/events" replace />

  return <Outlet />
}
