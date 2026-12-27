import { useEffect, useRef } from 'react'
import { ensureGsapRegistered, gsap, ScrollTrigger } from './gsapSetup'
import { smoothPath, type Point } from './catmullRom'
import { SIGNAL_SCENES } from './scenes'
import { useReducedMotion } from './useReducedMotion'

interface Anchor extends Point {
  id: string
  yFraction: number
}

const MOBILE_BREAKPOINT = 760
const MOBILE_X_PERCENT = 92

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
  const totalLengthRef = useRef(0)
  const anchorsRef = useRef<Anchor[]>([])
  const activeSceneRef = useRef<string | null>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const container = containerRef.current
    const path = pathRef.current
    const dot = dotRef.current
    const glow = glowRef.current
    if (!container || !path || !dot || !glow) return

    const wrapper = document.getElementById('page-wrapper')
    if (!wrapper) return

    const setSceneColor = (sceneId: string) => {
      if (activeSceneRef.current === sceneId) return
      activeSceneRef.current = sceneId
      const scene = SIGNAL_SCENES.find((s) => s.id === sceneId)
      const colorValue = scene ? `var(${scene.colorVar})` : 'var(--signal-core)'
      dot.style.setProperty('fill', colorValue)
      glow.style.setProperty('fill', colorValue)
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
      return
    }

    ensureGsapRegistered()

    let scrollTrigger: ScrollTrigger | undefined
    let resizeTimeout: number | undefined

    const build = () => {
      const wrapperHeight = wrapper.scrollHeight
      container.style.height = `${wrapperHeight}px`

      const anchors = readAnchors(container, wrapperHeight)
      anchorsRef.current = anchors
      if (anchors.length < 2) return

      const d = smoothPath(anchors)
      path.setAttribute('d', d)
      totalLengthRef.current = path.getTotalLength()

      scrollTrigger?.kill()
      scrollTrigger = ScrollTrigger.create({
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const length = totalLengthRef.current * self.progress
          const point = path.getPointAtLength(length)
          gsap.set([dot, glow], { attr: { cx: point.x, cy: point.y } })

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
          <filter id="signal-blur" x="-200%" y="-200%" width="500%" height="500%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <path ref={pathRef} className="signal-path" fill="none" />
        <circle
          ref={glowRef}
          r="10"
          filter="url(#signal-blur)"
          className="signal-glow"
          opacity="0.55"
        />
        <circle ref={dotRef} r="4" className="signal-dot" />
      </svg>
    </div>
  )
}
