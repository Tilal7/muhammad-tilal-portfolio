import { SignalAnchor } from '../components/SignalAnchor'
import { about } from '../data/content'

export function About() {
  return (
    <section className="section section-light about-section" id="about">
      <div className="shell about-grid">
        <div className="about-heading reveal">
          <p className="eyebrow">Scene 01 — Identity, continued</p>
          <h2 className="section-title">About</h2>
        </div>
        <div className="about-body reveal">
          <p className="pull">{about.pullQuote}</p>
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>
      </div>
      <SignalAnchor id="about" x={8} top={50} />
    </section>
  )
}
