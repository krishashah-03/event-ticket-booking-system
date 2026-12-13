export default function BookingSkeleton() {
  return (
    <div data-testid="booking-skeleton" aria-hidden="true" className="animate-pulse rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="flex justify-between">
        <div className="h-5 w-20 rounded-full bg-slate-200" />
        <div className="h-5 w-24 rounded-full bg-slate-200" />
      </div>
      <div className="mt-4 h-5 w-1/2 rounded bg-slate-200" />
      <div className="mt-3 h-4 w-1/3 rounded bg-slate-200" />
      <div className="mt-4 h-4 w-2/3 rounded bg-slate-200" />
    </div>
  )
}
