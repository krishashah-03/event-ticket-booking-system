export default function PageShell({ title, children }) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
      <div className="mt-4 text-slate-600">{children}</div>
    </main>
  )
}
