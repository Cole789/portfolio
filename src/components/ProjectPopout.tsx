import { useEffect, useRef } from 'react'
import type { Project } from '../content/portfolio'
import { useGlassTilt } from './useGlassTilt'

export function ProjectPopout({ project, onClose }: { project: Project; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const tilt = useGlassTilt()
  useEffect(() => {
    const element = dialog.current
    const previous = document.activeElement
    const overflow = document.body.style.overflow
    element?.showModal()
    document.body.style.overflow = 'hidden'
    document.body.classList.add('has-modal')
    return () => {
      element?.close()
      document.body.style.overflow = overflow
      document.body.classList.remove('has-modal')
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [])
  return <dialog ref={dialog} className="contact-stage" aria-labelledby="project-title" onCancel={event => { event.preventDefault(); onClose() }}>
    <article className="contact-window liquid-surface" data-liquid {...tilt}>
      <button className="close-orb" onClick={onClose} type="button" aria-label="Close project" autoFocus>×</button>
      <div className="glass-content"><p className="window-caption">{project.tag}</p><h2 id="project-title">{project.title}</h2><p>{project.detail}</p><p className="project-tools">{project.tools}</p>{'url' in project && <a className="aqua-button" href={project.url}>View source ↗</a>}</div>
    </article>
  </dialog>
}
