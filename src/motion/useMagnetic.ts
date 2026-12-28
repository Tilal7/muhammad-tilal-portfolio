import { useEffect } from 'react'
import { gsap } from './gsapSetup'
import { useReducedMotion } from './useReducedMotion'

const STRENGTH = 0.25
const MAX_OFFSET = 10

/**
 * Subtle magnetic pull for `.magnetic` elements — fine-pointer devices only,
 * and skipped entirely under reduced motion.
 */
export function useMagnetic() {
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion) return
    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    if (!isFinePointer) return

    const elements = Array.from(document.querySelectorAll<HTMLElement>('.magnetic'))
    const cleanups: Array<() => void> = []

    elements.forEach((el) => {
      const onMove = (event: MouseEvent) => {
        const rect = el.getBoundingClientRect()
        const x = event.clientX - (rect.left + rect.width / 2)
        const y = event.clientY - (rect.top + rect.height / 2)
        gsap.to(el, {
          x: gsap.utils.clamp(-MAX_OFFSET, MAX_OFFSET, x * STRENGTH),
          y: gsap.utils.clamp(-MAX_OFFSET, MAX_OFFSET, y * STRENGTH),
          duration: 0.3,
          ease: 'power2.out',
        })
      }
      const onLeave = () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.4, ease: 'elastic.out(1, 0.4)' })
      }

      el.addEventListener('mousemove', onMove)
      el.addEventListener('mouseleave', onLeave)
      cleanups.push(() => {
        el.removeEventListener('mousemove', onMove)
        el.removeEventListener('mouseleave', onLeave)
      })
    })

    return () => cleanups.forEach((fn) => fn())
  }, [reducedMotion])
}
