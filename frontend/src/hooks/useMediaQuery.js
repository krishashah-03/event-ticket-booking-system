import { useSyncExternalStore } from 'react'

export default function useMediaQuery(query) {
  const subscribe = (callback) => {
    const list = window.matchMedia(query)
    list.addEventListener('change', callback)
    return () => list.removeEventListener('change', callback)
  }

  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}
