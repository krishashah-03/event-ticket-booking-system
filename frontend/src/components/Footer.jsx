const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          <span className="font-semibold text-indigo-600">EventHub</span> · Book tickets for live events
        </p>
        <p>© {YEAR} EventHub. All rights reserved.</p>
      </div>
    </footer>
  )
}
