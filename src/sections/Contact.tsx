import { useEffect, useRef, useState, type FormEvent } from 'react'
import { SignalAnchor } from '../components/SignalAnchor'
import { LinkButton, Button } from '../components/Button'
import { personal } from '../data/personal'
import { gsap } from '../motion/gsapSetup'
import { SIGNAL_SCENE_EVENT } from '../motion/SignalLayer'
import { useReducedMotion } from '../motion/useReducedMotion'

interface FormValues {
  name: string
  email: string
  message: string
}

const initialValues: FormValues = { name: '', email: '', message: '' }

export function Contact() {
  const [values, setValues] = useState<FormValues>(initialValues)
  const [errors, setErrors] = useState<Partial<FormValues>>({})
  const [status, setStatus] = useState('')
  const arrivalRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  // The signal's actual arrival at its final destination -- one
  // deliberate pulse through the rings, distinct from their quiet
  // ambient idle animation.
  useEffect(() => {
    if (reducedMotion) return
    const arrival = arrivalRef.current
    if (!arrival) return

    const onScene = (event: Event) => {
      const detail = (event as CustomEvent<{ id: string }>).detail
      if (detail?.id !== 'contact') return
      gsap.fromTo(
        arrival,
        { scale: 1, opacity: 1 },
        { scale: 1.6, opacity: 0.4, duration: 0.8, ease: 'power2.out', yoyo: true, repeat: 1 },
      )
    }

    window.addEventListener(SIGNAL_SCENE_EVENT, onScene)
    return () => window.removeEventListener(SIGNAL_SCENE_EVENT, onScene)
  }, [reducedMotion])

  const validate = (): boolean => {
    const nextErrors: Partial<FormValues> = {}
    if (!values.name.trim()) nextErrors.name = 'Please enter your name.'
    if (!values.email.trim()) {
      nextErrors.email = 'Please enter your email.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      nextErrors.email = 'That email address doesn’t look right.'
    }
    if (!values.message.trim()) nextErrors.message = 'Add a short message.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!validate()) {
      setStatus('Please fix the highlighted fields.')
      return
    }

    const subject = encodeURIComponent(`Portfolio enquiry from ${values.name}`)
    const body = encodeURIComponent(`${values.message}\n\n— ${values.name} (${values.email})`)
    window.location.href = `mailto:${personal.email}?subject=${subject}&body=${body}`
    setStatus(
      'Opening your email app with this message pre-filled — nothing is sent automatically from this page.',
    )
  }

  return (
    <section className="section section-light contact-section" id="contact">
      <div className="shell contact-grid">
        <div className="contact-intro reveal">
          <h2 className="section-title">Have something worth building? Let’s talk.</h2>
          <p>
            {personal.availability}. The fastest way to reach me is email — the form opens a message
            pre-addressed to me in your own mail app; it doesn’t send anything from this page
            directly.
          </p>
          <ul className="contact-list">
            <li>
              <a href={`mailto:${personal.email}`}>{personal.email}</a>
            </li>
            <li>
              <a href={personal.github} target="_blank" rel="noopener">
                github.com/Tilal7
              </a>
            </li>
            <li>
              <a href={personal.linkedin} target="_blank" rel="noopener">
                LinkedIn
              </a>
            </li>
            <li>
              <span>{personal.location}</span>
            </li>
          </ul>
          <LinkButton
            href={personal.resumePath}
            target="_blank"
            rel="noopener"
            variant="outline"
            className="contact-resume"
          >
            Download résumé
          </LinkButton>
        </div>

        <form className="contact-form reveal" noValidate onSubmit={onSubmit}>
          <div className="field">
            <input
              type="text"
              id="name"
              name="name"
              placeholder=" "
              autoComplete="name"
              value={values.name}
              onChange={(e) => setValues({ ...values, name: e.target.value })}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'name-error' : undefined}
            />
            <label htmlFor="name">Your name</label>
            {errors.name && (
              <p className="field-error" id="name-error" role="alert">
                {errors.name}
              </p>
            )}
          </div>

          <div className="field">
            <input
              type="email"
              id="email"
              name="email"
              placeholder=" "
              autoComplete="email"
              value={values.email}
              onChange={(e) => setValues({ ...values, email: e.target.value })}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
            <label htmlFor="email">Your email</label>
            {errors.email && (
              <p className="field-error" id="email-error" role="alert">
                {errors.email}
              </p>
            )}
          </div>

          <div className="field">
            <textarea
              id="message"
              name="message"
              rows={4}
              placeholder=" "
              value={values.message}
              onChange={(e) => setValues({ ...values, message: e.target.value })}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? 'message-error' : undefined}
            />
            <label htmlFor="message">Message</label>
            {errors.message && (
              <p className="field-error" id="message-error" role="alert">
                {errors.message}
              </p>
            )}
          </div>

          <Button type="submit" variant="solid">
            Open email draft
          </Button>
          <p className="form-status" role="status" aria-live="polite">
            {status}
          </p>
        </form>
      </div>

      <div className="arrival-rings" ref={arrivalRef} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <SignalAnchor id="contact" x={50} top={60} />
    </section>
  )
}
