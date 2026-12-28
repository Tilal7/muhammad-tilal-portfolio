import { useEffect } from 'react'

/**
 * Marks the document as JS-capable and progressively reveals `.reveal`
 * elements as they enter the viewport. Content is fully visible without
 * this running at all — it only ever adds, never gates, visibility.
 *
 * IntersectionObserver alone only fires for a frame that actually renders
 * with the element inside its bounds. Any kind of jump — a nav link click,
 * a direct #hash load, the browser's native scroll-restoration landing a
 * plain reload mid-page, or an instant (e.g. reduced-motion) scroll — can
 * move the viewport past a section without ever rendering that frame,
 * leaving it stuck at opacity: 0 forever. A lightweight scroll listener
 * backstops that: anything already at or above the current scroll position
 * is revealed immediately, regardless of how the viewport got there.
 */
export function useScrollReveal() {
  useEffect(() => {
    document.documentElement.classList.add('js-ready')

    const revealAlreadyPassed = () => {
      document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => {
        if (el.getBoundingClientRect().top <= window.innerHeight) {
          el.classList.add('is-visible')
        }
      })
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    )

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    revealAlreadyPassed()

    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        ticking = false
        revealAlreadyPassed()
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])
}
