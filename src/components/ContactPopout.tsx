import { lazy, Suspense, useEffect, useRef } from 'react'
import { profile } from '../content/profile'
import { PhotographicEnvironment } from './PhotographicEnvironment'
import { useGlassTilt } from './useGlassTilt'

const LiquidScene = lazy(() => import('../scene/LiquidScene'))

export function ContactPopout({ onClose, enhanced }: { onClose: () => void; enhanced: boolean }) {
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
    return () => {
      dialog.close()
      document.body.style.overflow = previousOverflow
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
  }, [])

  return (
    <dialog ref={dialogRef} className="contact-stage" aria-labelledby="contact-title" onCancel={(event) => { event.preventDefault(); onClose() }}>
      <PhotographicEnvironment className="contact-scenery" />
      {enhanced && <Suspense fallback={null}><LiquidScene surfaceRef={surfaceRef} dimmed /></Suspense>}
      <section ref={surfaceRef} className="contact-window liquid-surface" {...tilt}>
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
