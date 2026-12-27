import { useEffect } from 'react'

/**
 * A client-rendered SPA has no element matching the URL's #hash at the
 * moment the browser parses the initial HTML, so the browser's native
 * "scroll to fragment on load" never has a target and silently does
 * nothing. This replays that scroll once content exists.
 */
export function useHashScroll() {
  useEffect(() => {
    const hash = window.location.hash
    if (!hash) return

    const id = decodeURIComponent(hash.slice(1))
    const target = document.getElementById(id)
    target?.scrollIntoView({ block: 'start' })
  }, [])
}
