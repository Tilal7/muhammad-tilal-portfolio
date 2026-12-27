import type { CSSProperties } from 'react'
import { SignalAnchor } from '../components/SignalAnchor'
import { language } from '../data/content'

interface BarStyle extends CSSProperties {
  '--bar-h': string
  '--bar-delay': string
}

// Fixed, hand-tuned heights — an original abstract composition, not a real
// recording. Values are percentages of the bar track height.
const WAVEFORM_HEIGHTS = [
  18, 34, 22, 48, 62, 40, 28, 55, 72, 50, 30, 20, 45, 68, 58, 36, 24, 42, 65, 80, 60, 38, 26, 48,
  70, 54, 32, 20, 40, 62, 75, 56, 34, 22, 46, 64, 50, 30, 18, 36, 58, 44, 28, 16, 32, 50, 38, 22,
  14, 26,
]

export function Language() {
  return (
    <section className="section section-light language-section" id="language">
      <div className="shell language-grid">
        <div className="language-copy reveal">
          <p className="eyebrow">{language.eyebrow}</p>
          <h2 className="section-title">{language.title}</h2>
          <p className="language-intro">{language.intro}</p>
          <ul className="dash-list">
            {language.capabilities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="language-disclosure">{language.disclosure}</p>
        </div>

        <div
          className="waveform reveal"
          role="img"
          aria-label="Abstract decorative waveform illustration"
        >
          {WAVEFORM_HEIGHTS.map((height, i) => (
            <span
              key={i}
              className="waveform-bar"
              style={{ '--bar-h': `${height}%`, '--bar-delay': `${(i % 12) * 0.08}s` } as BarStyle}
            />
          ))}
        </div>
      </div>
      <SignalAnchor id="language" x={88} top={50} />
    </section>
  )
}
