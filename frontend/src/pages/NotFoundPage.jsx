import { Link } from 'react-router-dom'
import usePageTitle from '../hooks/usePageTitle'
import { buttonClasses } from '../utils/styles'

export default function NotFoundPage() {
  usePageTitle('Page not found')

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <p className="text-5xl font-bold text-indigo-600" aria-hidden="true">
        404
      </p>
      <h1 className="mt-4 text-2xl font-semibold text-slate-900 sm:text-3xl">Page not found</h1>
      <p className="mt-2 max-w-md text-slate-600">The page you are looking for doesn’t exist or has been moved.</p>
      <Link to="/events" className={buttonClasses('primary', { className: 'mt-6' })}>
        Back to Events
      </Link>
    </main>
  )
}
