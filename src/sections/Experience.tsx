import { SignalAnchor } from '../components/SignalAnchor'
import { timeline } from '../data/experience'

export function Experience() {
  return (
    <section className="section section-dark experience-section" id="experience">
      <div className="shell">
        <p className="eyebrow reveal">Scene 05 — Experience</p>
        <h2 className="section-title reveal">Where the time went</h2>

        <ol className="timeline reveal">
          {timeline.map((entry) => (
            <li key={entry.id} className="timeline-entry">
              <span className="timeline-marker" aria-hidden="true" />
              <div className="timeline-when">
                <span>{entry.range}</span>
                <span className="timeline-location">{entry.location}</span>
              </div>
              <div className="timeline-body">
                <h3>{entry.title}</h3>
                <p className="timeline-subtitle">{entry.subtitle}</p>
                {entry.points.length > 1 ? (
                  <ul className="dash-list">
                    {entry.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="timeline-note">{entry.points[0]}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <SignalAnchor id="experience" x={10} top={50} />
    </section>
  )
}
