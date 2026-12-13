// Shared Tailwind class strings so buttons and inputs look the same on every page.

const BUTTON_BASE =
  'inline-flex items-center justify-center rounded-lg text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60'

const BUTTON_VARIANTS = {
  primary: 'bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 focus-visible:ring-indigo-500',
  secondary: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus-visible:ring-indigo-500',
  accent: 'border border-indigo-200 text-indigo-700 hover:bg-indigo-50 focus-visible:ring-indigo-500',
  danger: 'bg-red-600 text-white shadow-sm hover:bg-red-700 focus-visible:ring-red-500',
  dangerOutline: 'border border-red-200 text-red-600 hover:bg-red-50 focus-visible:ring-red-500',
}

const BUTTON_SIZES = {
  sm: 'px-3 py-1.5',
  md: 'px-4 py-2',
}

export function buttonClasses(variant = 'primary', { size = 'md', block = false, className = '' } = {}) {
  return [BUTTON_BASE, BUTTON_VARIANTS[variant], BUTTON_SIZES[size], block && 'w-full', className].filter(Boolean).join(' ')
}

export const INPUT_CLASSES =
  'block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500'

export const INPUT_ERROR_CLASSES = 'border-red-400'
