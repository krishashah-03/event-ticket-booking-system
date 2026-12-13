import { useEffect } from 'react'

const APP_NAME = 'EventHub'

// Sets the browser tab title, e.g. "Events · EventHub".
export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${APP_NAME}` : APP_NAME
  }, [title])
}
