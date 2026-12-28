import { useEffect, useRef, useState } from 'react'
import { navLinks } from '../data/nav'
import { personal } from '../data/personal'
import { useActiveSection } from '../hooks/useActiveSection'

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const firstLinkRef = useRef<HTMLAnchorElement>(null)
  // "top" is tracked but has no nav link, so the hero correctly shows no
  // active item instead of letting "About" be the first thing to match.
  const sectionIds = ['top', ...navLinks.map((link) => link.href.replace('#', ''))]
  const activeId = useActiveSection(sectionIds)

  useEffect(() => {
    if (!menuOpen) return

    firstLinkRef.current?.focus()
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        toggleRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  return (
    <>
      <header className="site-header">
        <div className="shell header-row">
          <a href="#top" className="mark">
            {personal.initials}
            <span>.</span>
          </a>

          <nav className="primary-nav" aria-label="Primary">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                aria-current={activeId === link.href.slice(1) ? 'true' : undefined}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <a className="btn btn-ghost" href={personal.resumePath} target="_blank" rel="noopener">
              Résumé
            </a>
            <button
              ref={toggleRef}
              className="menu-toggle"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <nav
        id="mobile-nav"
        className={`mobile-nav ${menuOpen ? 'is-open' : ''}`}
        aria-label="Mobile"
        aria-hidden={!menuOpen}
      >
        {navLinks.map((link, index) => (
          <a
            key={link.href}
            href={link.href}
            ref={index === 0 ? firstLinkRef : undefined}
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => setMenuOpen(false)}
          >
            {link.label}
          </a>
        ))}
        <a href={personal.resumePath} target="_blank" rel="noopener" tabIndex={menuOpen ? 0 : -1}>
          Résumé ↗
        </a>
      </nav>
    </>
  )
}
