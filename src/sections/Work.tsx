import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { SignalAnchor } from '../components/SignalAnchor'
import { projects } from '../data/projects'
import { gsap } from '../motion/gsapSetup'
import { SIGNAL_SCENE_EVENT } from '../motion/SignalLayer'
import { useReducedMotion } from '../motion/useReducedMotion'

const linkStatusLabel: Record<string, string> = {
  unavailable: 'Private client project — no public repository',
  conceptual: 'Conceptual demonstration — not a production system',
  repo: 'Source available',
}

export function Work() {
  const [activeIndex, setActiveIndex] = useState(0)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const pulseRef = useRef<SVGCircleElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const baseId = useId()
  const reducedMotion = useReducedMotion()
  const active = projects[activeIndex]!
  const [pulseKey, setPulseKey] = useState(0)

  // Re-run the pipeline pulse whenever the project changes, and once more
  // when the signal itself arrives at this section -- the engineering
  // scene greeting the visitor with its own system running once.
  useEffect(() => {
    if (reducedMotion) return
    const onScene = (event: Event) => {
      const detail = (event as CustomEvent<{ id: string }>).detail
      if (detail?.id === 'work') setPulseKey((k) => k + 1)
    }
    window.addEventListener(SIGNAL_SCENE_EVENT, onScene)
    return () => window.removeEventListener(SIGNAL_SCENE_EVENT, onScene)
  }, [reducedMotion])

  useEffect(() => {
    if (reducedMotion) return
    const pulse = pulseRef.current
    const path = pathRef.current
    if (!pulse || !path) return

    const length = path.getTotalLength()
    const proxy = { distance: 0 }
    const tween = gsap.to(proxy, {
      distance: length,
      duration: 1.4,
      ease: 'power1.inOut',
      onUpdate: () => {
        const point = path.getPointAtLength(proxy.distance)
        pulse.setAttribute('cx', String(point.x))
        pulse.setAttribute('cy', String(point.y))
      },
    })

    return () => {
      tween.kill()
    }
  }, [activeIndex, pulseKey, reducedMotion])

  const onKeyDown = (event: KeyboardEvent) => {
    const lastIndex = projects.length - 1
    let nextIndex: number | null = null

    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      nextIndex = activeIndex === lastIndex ? 0 : activeIndex + 1
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      nextIndex = activeIndex === 0 ? lastIndex : activeIndex - 1
    }

    if (nextIndex !== null) {
      event.preventDefault()
      setActiveIndex(nextIndex)
      tabRefs.current[nextIndex]?.focus()
    }
  }

  return (
    <section className="section section-dark work-section" id="work">
      <div className="shell">
        <h2 className="section-title reveal">Selected work</h2>
        <p className="work-intro reveal">
          Each project below includes a pipeline diagram showing how input actually becomes output.
        </p>

        <div className="workbench reveal">
          <div
            className="project-selector"
            role="tablist"
            aria-label="Projects"
            aria-orientation="vertical"
          >
            {projects.map((project, i) => (
              <button
                key={project.id}
                ref={(el) => {
                  tabRefs.current[i] = el
                }}
                role="tab"
                id={`${baseId}-tab-${project.id}`}
                aria-selected={i === activeIndex}
                aria-controls={`${baseId}-panel-${project.id}`}
                tabIndex={i === activeIndex ? 0 : -1}
                className={`project-selector-item ${i === activeIndex ? 'is-active' : ''}`}
                onClick={() => setActiveIndex(i)}
                onKeyDown={onKeyDown}
              >
                <span className="project-selector-index">0{i + 1}</span>
                <span>{project.title}</span>
              </button>
            ))}
          </div>

          <div
            role="tabpanel"
            id={`${baseId}-panel-${active.id}`}
            aria-labelledby={`${baseId}-tab-${active.id}`}
            className="project-detail"
            tabIndex={0}
          >
            <p className="project-tagline">{active.tagline}</p>

            <svg className="pipeline-svg" viewBox="0 0 400 60" aria-hidden="true">
              <path ref={pathRef} d="M 20 30 L 380 30" className="pipeline-line" />
              {active.pipeline.map((stage, i) => {
                const step = active.pipeline.length > 1 ? 360 / (active.pipeline.length - 1) : 0
                return (
                  <circle key={stage} cx={20 + i * step} cy={30} r={4} className="pipeline-node" />
                )
              })}
              <circle ref={pulseRef} r={6} className="pipeline-pulse" cx={20} cy={30} />
            </svg>
            <ol className="pipeline-labels">
              {active.pipeline.map((stage) => (
                <li key={stage}>{stage}</li>
              ))}
            </ol>

            <dl className="project-facts">
              <div>
                <dt>Problem</dt>
                <dd>{active.problem}</dd>
              </div>
              <div>
                <dt>My contribution</dt>
                <dd>{active.contribution}</dd>
              </div>
              <div>
                <dt>Approach</dt>
                <dd>{active.approach}</dd>
              </div>
            </dl>

            <ul className="tag-list project-stack">
              {active.stack.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>

            <p className="project-limitations">{active.limitations}</p>
            <p className="project-link-status">
              {linkStatusLabel[active.links[0]?.status ?? 'unavailable']}
            </p>
          </div>
        </div>
      </div>
      <SignalAnchor id="work" x={12} top={55} />
    </section>
  )
}
