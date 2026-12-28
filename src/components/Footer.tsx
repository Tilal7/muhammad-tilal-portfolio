import { personal } from '../data/personal'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-row">
        <a href="#top" className="mark">
          {personal.initials}
          <span>.</span>
        </a>
        <ul className="footer-links">
          <li>
            <a href={personal.github} target="_blank" rel="noopener" aria-label="GitHub">
              GitHub
            </a>
          </li>
          <li>
            <a href={personal.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn">
              LinkedIn
            </a>
          </li>
          <li>
            <a href={`mailto:${personal.email}`} aria-label="Email">
              Email
            </a>
          </li>
          <li>
            <a href="#top">Back to top</a>
          </li>
        </ul>
        <p className="footer-note">
          © {new Date().getFullYear()} {personal.fullName}.
        </p>
      </div>
    </footer>
  )
}
