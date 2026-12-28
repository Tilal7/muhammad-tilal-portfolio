import { useEffect, useRef, type CSSProperties } from 'react'
import { SignalAnchor } from '../components/SignalAnchor'
import { LinkButton } from '../components/Button'
import { personal } from '../data/personal'
import { gsap } from '../motion/gsapSetup'
import { useReducedMotion } from '../motion/useReducedMotion'

interface DelayStyle extends CSSProperties {
  '--rise-delay': string
}

// Starts at 0 deliberately: the name is the single most important thing
// on the page, and it shouldn't wait on a cascade delay on top of
// React's own mount time before it starts appearing.
const delayStyle = (index: number): DelayStyle => ({ '--rise-delay': `${index * 0.07}s` })

export function Hero() {
  const rootRef = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()

  // Decorative-only: the aperture ring, the light sweep, and a very subtle
  // portrait scale-settle. Nothing here ever controls whether the name,
  // role, lede, portrait or CTAs are visible — those are always visible by
  // default in plain CSS (see hero.css), so a slow/interrupted/failed
  // animation can never hide essential content.
  useEffect(() => {
    if (reducedMotion) return
    const root = rootRef.current
    if (!root) return

    const ctx = gsap.context(() => {
      const img = root.querySelector('.portrait-frame img')
      const aperture = root.querySelector('.portrait-aperture')
      const sheen = root.querySelector('.portrait-sheen')
      if (!img || !aperture || !sheen) return

      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } })
      tl.from(img, { scale: 1.08, duration: 1.3, ease: 'power3.out' }, 0)
        .fromTo(
          aperture,
          { opacity: 0, rotate: -18 },
          { opacity: 1, rotate: 0, duration: 0.5 },
          0.1,
        )
        .to(aperture, { opacity: 0, rotate: 16, duration: 0.7, ease: 'power2.in' }, 0.55)
        .fromTo(
          sheen,
          { xPercent: -130, opacity: 0 },
          { xPercent: 130, opacity: 0.8, duration: 0.9, ease: 'power2.inOut' },
          0.2,
        )
        .to(sheen, { opacity: 0, duration: 0.3 }, '>-0.3')
    }, root)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section className="hero" id="top" ref={rootRef}>
      <div className="shell hero-grid">
        <div className="hero-copy">
          <h1 className="hero-name" aria-label={personal.fullName}>
            <span className="hero-line-wrap">
              <span className="hero-line" style={delayStyle(0)}>
                Muhammad Tilal
              </span>
            </span>
            <span className="hero-line-wrap">
              <span className="hero-line" style={delayStyle(1)}>
                Shahzad&nbsp;Gill
              </span>
            </span>
          </h1>
          <p className="hero-role rise" style={delayStyle(2)}>
            {personal.positioning}
          </p>
          <p className="hero-lede rise" style={delayStyle(3)}>
            {personal.heroLede}
          </p>
          <div className="hero-actions rise" style={delayStyle(4)}>
            <LinkButton href="#work" variant="solid">
              See the work
            </LinkButton>
            <LinkButton href="#contact" variant="outline">
              Get in touch
            </LinkButton>
          </div>
        </div>

        <div className="hero-portrait rise" style={delayStyle(2)}>
          <div className="portrait-frame">
            <img
              src={personal.portraitPath}
              alt={`Portrait of ${personal.fullName}`}
              width="400"
              height="400"
              loading="eager"
              fetchPriority="high"
            />
            <div className="portrait-sheen" aria-hidden="true" />
          </div>
          <svg className="portrait-aperture" viewBox="0 0 200 200" aria-hidden="true">
            {Array.from({ length: 12 }).map((_, i) => (
              <line
                key={i}
                x1="100"
                y1="100"
                x2="100"
                y2="6"
                transform={`rotate(${i * 30} 100 100)`}
                stroke="var(--signal-core)"
                strokeWidth="1"
              />
            ))}
          </svg>
          <p className="portrait-caption">
            Based in {personal.location}
            <br />
            {personal.availability}
          </p>
        </div>
      </div>

      <SignalAnchor id="hero" x={88} top={42} />

      <a href="#about" className="scroll-cue" aria-label="Scroll to About section">
        <span />
      </a>
    </section>
  )
}
