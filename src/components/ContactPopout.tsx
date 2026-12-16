import { useEffect, useRef } from 'react'
import { profile } from '../content/profile'
import { useGlassTilt } from './useGlassTilt'

export function ContactPopout({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const surfaceRef = useRef<HTMLElement>(null)
  const tilt = useGlassTilt()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    document.body.classList.add('has-modal')
    return () => {
      dialog.close()
      document.body.style.overflow = previousOverflow
      document.body.classList.remove('has-modal')
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
  }, [])

  return (
    <dialog ref={dialogRef} className="contact-stage" aria-labelledby="contact-title" onCancel={(event) => { event.preventDefault(); onClose() }}>
      <section ref={surfaceRef} className="contact-window liquid-surface" data-liquid {...tilt}>
        <button className="close-orb" type="button" aria-label="Close contact window" onClick={onClose} autoFocus>×</button>
        <div className="glass-content">
          <p className="window-caption">Contact</p>
          <h2 id="contact-title">Let’s connect.</h2>
          <p className="contact-intro">Robotics, autonomy, and the ideas that move them forward.</p>
          <a className="email-link" href={`mailto:${profile.email}`}>{profile.email}</a>
          <nav className="contact-links" aria-label="Contact links">
            <a className="aqua-button" href={profile.linkedin}>LinkedIn <span aria-hidden="true">↗</span></a>
            <a className="aqua-button" href={profile.github}>GitHub <span aria-hidden="true">↗</span></a>
          </nav>
        </div>
      </section>
    </dialog>
  )
}
