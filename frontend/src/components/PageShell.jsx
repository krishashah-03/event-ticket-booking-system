import usePageTitle from '../hooks/usePageTitle'

export default function PageShell({ title, subtitle, children }) {
  usePageTitle(title)

  return (
    <main className="mx-auto w-full flex-1 max-w-6xl px-4 py-8 sm:px-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-slate-600">{subtitle}</p>}
      </header>
      <div className="mt-6 text-slate-600">{children}</div>
    </main>
  )
}
