const CATEGORY_STYLES = {
  concert: 'bg-purple-100 text-purple-700',
  conference: 'bg-blue-100 text-blue-700',
  sports: 'bg-green-100 text-green-700',
  theatre: 'bg-rose-100 text-rose-700',
}

export default function CategoryBadge({ category }) {
  const style = CATEGORY_STYLES[String(category).toLowerCase()] ?? 'bg-slate-100 text-slate-700'

  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${style}`}>{category}</span>
}
