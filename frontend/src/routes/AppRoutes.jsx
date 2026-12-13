import { Navigate, Route, Routes } from 'react-router-dom'
import LoadingScreen from '../components/LoadingScreen'
import useAuth from '../context/useAuth'
import AdminPage from '../pages/AdminPage'
import BookingsPage from '../pages/BookingsPage'
import EventsPage from '../pages/EventsPage'
import LoginPage from '../pages/LoginPage'
import NotFoundPage from '../pages/NotFoundPage'
import RegisterPage from '../pages/RegisterPage'
import GuestRoute from './GuestRoute'
import ProtectedRoute from './ProtectedRoute'

function RootRedirect() {
  const { user, loading } = useAuth()

  if (loading) return <LoadingScreen />
  return <Navigate to={user ? '/events' : '/login'} replace />
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/events" element={<EventsPage />} />
        <Route path="/bookings" element={<BookingsPage />} />
      </Route>

      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin" element={<AdminPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
