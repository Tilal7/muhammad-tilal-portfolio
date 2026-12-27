import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { SignalAnchor } from '../components/SignalAnchor'
import { skillGroups } from '../data/skills'

const NODE_POSITIONS = [
  { x: 50, y: 10 },
  { x: 88, y: 32 },
  { x: 76, y: 78 },
  { x: 24, y: 78 },
  { x: 12, y: 32 },
]

export function Capabilities() {
  const [activeIndex, setActiveIndex] = useState(0)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const baseId = useId()

  const onKeyDown = (event: KeyboardEvent) => {
    const lastIndex = skillGroups.length - 1
    let nextIndex: number | null = null

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = activeIndex === lastIndex ? 0 : activeIndex + 1
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = activeIndex === 0 ? lastIndex : activeIndex - 1
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = lastIndex
    }

    if (nextIndex !== null) {
      event.preventDefault()
      setActiveIndex(nextIndex)
      tabRefs.current[nextIndex]?.focus()
    }
  }

  const active = skillGroups[activeIndex]!

  return (
    <section className="section section-dark capabilities-section" id="capabilities">
      <div className="shell">
        <p className="eyebrow reveal">Scene 02 — Intelligence</p>
        <h2 className="section-title reveal">What I work with</h2>
        <p className="capabilities-intro reveal">
          Select a node to see what it covers and how it connects to real work — a map of
          capability, not a progress-bar guess at mastery.
        </p>

        <div className="capabilities-map reveal">
          <svg
            className="network-svg"
            viewBox="0 0 100 90"
            aria-hidden="true"
            preserveAspectRatio="xMidYMid meet"
          >
            {NODE_POSITIONS.map((pos, i) => (
              <line
                key={`line-${skillGroups[i]!.id}`}
                x1={50}
                y1={45}
                x2={pos.x}
                y2={pos.y}
                className={`network-line ${i === activeIndex ? 'is-active' : ''}`}
              />
            ))}
            <circle cx={50} cy={45} r={3} className="network-hub" />
            {NODE_POSITIONS.map((pos, i) => (
              <circle
                key={`node-${skillGroups[i]!.id}`}
                cx={pos.x}
                cy={pos.y}
                r={i === activeIndex ? 3.2 : 2.2}
                className={`network-node ${i === activeIndex ? 'is-active' : ''}`}
              />
            ))}
          </svg>

          <div
            className="capability-tabs"
            role="tablist"
            aria-label="Technical capability categories"
          >
            {skillGroups.map((group, i) => (
              <button
                key={group.id}
                ref={(el) => {
                  tabRefs.current[i] = el
                }}
                role="tab"
                id={`${baseId}-tab-${group.id}`}
                aria-selected={i === activeIndex}
                aria-controls={`${baseId}-panel-${group.id}`}
                tabIndex={i === activeIndex ? 0 : -1}
                className={`capability-tab ${i === activeIndex ? 'is-active' : ''}`}
                onClick={() => setActiveIndex(i)}
                onKeyDown={onKeyDown}
              >
                {group.title}
              </button>
            ))}
          </div>

          <div
            role="tabpanel"
            id={`${baseId}-panel-${active.id}`}
            aria-labelledby={`${baseId}-tab-${active.id}`}
            className="capability-panel"
            tabIndex={0}
          >
            <h3>{active.title}</h3>
            <p>{active.description}</p>
            <ul className="tag-list">
              {active.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <SignalAnchor id="capabilities" x={50} top={55} />
    </section>
  )
}
