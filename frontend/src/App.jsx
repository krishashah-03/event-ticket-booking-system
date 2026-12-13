import { Toaster } from 'react-hot-toast'
import Navbar from './components/Navbar'
import AppRoutes from './routes/AppRoutes'

function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Toaster position="top-right" />
      <Navbar />
      <AppRoutes />
    </div>
  )
}

export default App
