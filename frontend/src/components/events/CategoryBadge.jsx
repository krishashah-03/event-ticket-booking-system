import Badge from '../Badge'

const CATEGORY_TONES = {
  concert: 'purple',
  conference: 'blue',
  sports: 'green',
  theatre: 'rose',
}

export default function CategoryBadge({ category }) {
  return <Badge tone={CATEGORY_TONES[String(category).toLowerCase()] ?? 'slate'}>{category}</Badge>
}
