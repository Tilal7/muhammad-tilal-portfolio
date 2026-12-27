import { useEffect, useRef } from 'react'
import { SignalAnchor } from '../components/SignalAnchor'
import { LinkButton } from '../components/Button'
import { personal } from '../data/personal'
import { gsap } from '../motion/gsapSetup'
import { useReducedMotion } from '../motion/useReducedMotion'

export function Hero() {
  const rootRef = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const heading = root.querySelectorAll<HTMLElement>('.hero-line')
    const fadeTargets = root.querySelectorAll<HTMLElement>('[data-hero-fade]')
    const frame = root.querySelector<HTMLElement>('.portrait-frame')
    const aperture = root.querySelector<HTMLElement>('.portrait-aperture')
    const sheen = root.querySelector<HTMLElement>('.portrait-sheen')

    if (reducedMotion) {
      const targets = [...heading, ...fadeTargets, frame, aperture, sheen].filter(
        (el): el is HTMLElement => el !== null,
      )
      gsap.set(targets, { clearProps: 'all' })
      return
    }

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

    tl.set(frame, { clipPath: 'circle(8% at 50% 38%)' })
      .set(aperture, { opacity: 1, rotate: -18 })
      .from(
        heading,
        { yPercent: 115, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power4.out' },
        0.1,
      )
      .to(frame, { clipPath: 'circle(150% at 50% 38%)', duration: 1.1, ease: 'power3.inOut' }, 0.25)
      .to(aperture, { opacity: 0, rotate: 12, duration: 0.9, ease: 'power2.out' }, 0.3)
      .fromTo(
        sheen,
        { xPercent: -130, opacity: 0.8 },
        { xPercent: 130, opacity: 0, duration: 1, ease: 'power2.inOut' },
        0.5,
      )
      .from(
        fadeTargets,
        { y: 18, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power2.out' },
        0.55,
      )

    return () => {
      tl.kill()
    }
  }, [reducedMotion])

  return (
    <section className="hero" id="top" ref={rootRef}>
      <div className="shell hero-grid">
        <div className="hero-copy">
          <p className="eyebrow" data-hero-fade>
            Scene 01 — Identity
          </p>
          <h1 className="hero-name" aria-label={personal.fullName}>
            <span className="hero-line-wrap">
              <span className="hero-line">Muhammad Tilal</span>
            </span>
            <span className="hero-line-wrap">
              <span className="hero-line">Shahzad&nbsp;Gill</span>
            </span>
          </h1>
          <p className="hero-role" data-hero-fade>
            {personal.positioning}
          </p>
          <p className="hero-lede" data-hero-fade>
            {personal.heroLede}
          </p>
          <div className="hero-actions" data-hero-fade>
            <LinkButton href="#work" variant="solid">
              See the work
            </LinkButton>
            <LinkButton href="#contact" variant="outline">
              Get in touch
            </LinkButton>
          </div>
        </div>

        <div className="hero-portrait" data-hero-fade>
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
                stroke="var(--c-mint)"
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
