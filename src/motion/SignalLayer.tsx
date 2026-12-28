import { useEffect, useRef } from 'react'
import { ensureGsapRegistered, ScrollTrigger } from './gsapSetup'
import { smoothPath, type Point } from './catmullRom'
import { SIGNAL_SCENES } from './scenes'
import { useReducedMotion } from './useReducedMotion'

interface Anchor extends Point {
  id: string
  yFraction: number
}

const MOBILE_BREAKPOINT = 760
const MOBILE_X_PERCENT = 92
const TRAIL_LENGTH = 5
const TRAIL_SPACING = 3

/** Fires once per scene change so sections can react to the signal's
 * arrival without SignalLayer needing to know anything about them. */
export const SIGNAL_SCENE_EVENT = 'signal:scene'

function readAnchors(container: HTMLElement, wrapperHeight: number): Anchor[] {
  const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-signal-anchor]'))
  const containerRect = container.getBoundingClientRect()
  const isMobile = window.innerWidth <= MOBILE_BREAKPOINT

  return nodes.map((node) => {
    const rect = node.getBoundingClientRect()
    const xPercent = isMobile ? MOBILE_X_PERCENT : Number(node.dataset.signalX ?? '50')
    const y = rect.top - containerRect.top + rect.height / 2
    return {
      id: node.dataset.signalAnchor ?? '',
      x: (xPercent / 100) * containerRect.width,
      y,
      yFraction: wrapperHeight > 0 ? y / wrapperHeight : 0,
    }
  })
}

export function SignalLayer() {
  const containerRef = useRef<HTMLDivElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const glowRef = useRef<SVGCircleElement>(null)
  const dotRef = useRef<SVGCircleElement>(null)
  const ringRef = useRef<SVGCircleElement>(null)
  const trailRefs = useRef<Array<SVGCircleElement | null>>([])
  const totalLengthRef = useRef(0)
  const anchorsRef = useRef<Anchor[]>([])
  const activeSceneRef = useRef<string | null>(null)
  const historyRef = useRef<Point[]>([])
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const container = containerRef.current
    const path = pathRef.current
    const dot = dotRef.current
    const glow = glowRef.current
    const ring = ringRef.current
    if (!container || !path || !dot || !glow || !ring) return

    const wrapper = document.getElementById('page-wrapper')
    if (!wrapper) return

    const setSceneColor = (sceneId: string) => {
      if (activeSceneRef.current === sceneId) return
      activeSceneRef.current = sceneId
      const scene = SIGNAL_SCENES.find((s) => s.id === sceneId)
      const colorValue = scene ? `var(${scene.colorVar})` : 'var(--signal-core)'
      dot.style.setProperty('fill', colorValue)
      glow.style.setProperty('fill', colorValue)
      ring.style.setProperty('stroke', colorValue)
      window.dispatchEvent(new CustomEvent(SIGNAL_SCENE_EVENT, { detail: { id: sceneId } }))
    }

    if (reducedMotion) {
      // Static alternative: lay every anchor out along a gentle straight
      // line and skip all scroll-driven computation entirely.
      container.style.height = `${wrapper.scrollHeight}px`
      const anchors = readAnchors(container, wrapper.scrollHeight)
      anchorsRef.current = anchors
      const d = smoothPath(anchors)
      path.setAttribute('d', d)
      path.style.opacity = '0.18'
      dot.style.display = 'none'
      glow.style.display = 'none'
      ring.style.display = 'none'
      trailRefs.current.forEach((el) => el?.style.setProperty('display', 'none'))
      return
    }

    ensureGsapRegistered()

    let scrollTrigger: ScrollTrigger | undefined
    let resizeTimeout: number | undefined

    const build = () => {
      // Reset first: this layer's own previous height is itself part of
      // #page-wrapper's overflow (it's position: absolute with no
      // overflow clipping on the wrapper), so measuring scrollHeight
      // without resetting first can "ratchet" upward -- if real content
      // ever gets even slightly shorter (a font swap, mobile browser
      // chrome changing viewport height), the stale taller layer height
      // props up every future measurement, leaving invisible overflow
      // below the real footer that the page scrolls into forever after.
      container.style.height = '0px'
      const wrapperHeight = wrapper.scrollHeight
      container.style.height = `${wrapperHeight}px`

      const anchors = readAnchors(container, wrapperHeight)
      anchorsRef.current = anchors
      if (anchors.length < 2) return

      const d = smoothPath(anchors)
      path.setAttribute('d', d)
      totalLengthRef.current = path.getTotalLength()
      historyRef.current = []

      scrollTrigger?.kill()
      scrollTrigger = ScrollTrigger.create({
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const length = totalLengthRef.current * self.progress
          const point = path.getPointAtLength(length)

          dot.setAttribute('cx', String(point.x))
          dot.setAttribute('cy', String(point.y))
          glow.setAttribute('cx', String(point.x))
          glow.setAttribute('cy', String(point.y))
          ring.setAttribute('cx', String(point.x))
          ring.setAttribute('cy', String(point.y))

          const history = historyRef.current
          history.push(point)
          if (history.length > TRAIL_LENGTH * TRAIL_SPACING + 1) history.shift()
          trailRefs.current.forEach((el, i) => {
            if (!el) return
            const sampleIndex = history.length - 1 - (i + 1) * TRAIL_SPACING
            const sample = history[Math.max(sampleIndex, 0)]
            if (sample) {
              el.setAttribute('cx', String(sample.x))
              el.setAttribute('cy', String(sample.y))
            }
          })

          let sceneIndex = 0
          for (let i = 0; i < anchors.length; i++) {
            if (self.progress >= (anchors[i]?.yFraction ?? 0)) sceneIndex = i
          }
          const scene = anchors[sceneIndex]
          if (scene) setSceneColor(scene.id)
        },
      })

      ScrollTrigger.refresh()
    }

    // Deliberately synchronous, not deferred: a version of this that ran
    // build() on the next requestAnimationFrame was tried (to let the
    // hero's first paint happen uncontested), but it reordered this
    // effect to run *after* useHashScroll's scrollIntoView() instead of
    // before it -- ScrollTrigger.refresh()'s own recalculation then reset
    // the scroll position it had just set, breaking direct #hash deep
    // links outright. A load-bearing feature beats a paint-timing
    // micro-optimisation; see docs/MOTION_SYSTEM.md.
    build()

    const resizeObserver = new ResizeObserver(() => {
      window.clearTimeout(resizeTimeout)
      resizeTimeout = window.setTimeout(build, 150)
    })
    resizeObserver.observe(wrapper)

    window.addEventListener('load', build)

    return () => {
      scrollTrigger?.kill()
      resizeObserver.disconnect()
      window.clearTimeout(resizeTimeout)
      window.removeEventListener('load', build)
    }
  }, [reducedMotion])

  return (
    <div ref={containerRef} className="signal-layer" aria-hidden="true">
      <svg className="signal-svg" width="100%" height="100%" preserveAspectRatio="none">
        <defs>
          <filter id="signal-blur" x="-150%" y="-150%" width="400%" height="400%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>
        <path ref={pathRef} className="signal-path" fill="none" />
        {Array.from({ length: TRAIL_LENGTH }).map((_, i) => (
          <circle
            key={i}
            ref={(el) => {
              trailRefs.current[i] = el
            }}
            r={4.5 - i * 0.6}
            className="signal-trail"
            style={{ opacity: 0.32 - i * 0.055 }}
          />
        ))}
        <circle ref={ringRef} r="13" className="signal-ring" fill="none" />
        <circle
          ref={glowRef}
          r="13"
          filter="url(#signal-blur)"
          className="signal-glow"
          opacity="0.6"
        />
        <circle ref={dotRef} r="5.5" className="signal-dot" />
      </svg>
    </div>
  )
}
