import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ContactPopout } from './components/ContactPopout'
import { PhotographicEnvironment } from './components/PhotographicEnvironment'
import { useGlassTilt } from './components/useGlassTilt'
import { environment } from './content/environment'
import { getWaterline } from './scene/depth'
import { profile } from './content/profile'
import './styles/global.css'

const LiquidScene = lazy(() => import('./scene/LiquidScene'))

function App() {
  const surfaceRef = useRef<HTMLDivElement>(null)
  const [contactOpen, setContactOpen] = useState(false)
  const [enhanced, setEnhanced] = useState(false)
  const tilt = useGlassTilt()

  useEffect(() => {
    const desktop = matchMedia('(min-width: 800px)')
    const update = () => setEnhanced(desktop.matches)
    update()
    desktop.addEventListener('change', update)
    return () => desktop.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const line = getWaterline()
      document.documentElement.style.setProperty('--waterline', `${line * 100}vh`)
      document.documentElement.dataset.depth = line < .5 ? 'underwater' : 'surface'
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <PhotographicEnvironment />
      {enhanced && !contactOpen && <Suspense fallback={null}><LiquidScene surfaceRef={surfaceRef} /></Suspense>}
      <header className="site-header">
        <a className="monogram" href="#main" aria-label="Coleman Donahue home">CD</a>
        <a className="header-link" href={profile.github}>GitHub <span aria-hidden="true">↗</span></a>
      </header>
      <main id="main">
      <section className="hero" aria-label="Introduction">
        <div ref={surfaceRef} className="hero-glass liquid-surface" {...tilt}>
          <div className="glass-content">
          <h1>{profile.name}</h1>
          <p className="headline">{profile.headline}</p>
          <p className="intro">{profile.introduction}</p>
          <nav className="contact-links" aria-label="Connect with Coleman">
            <button className="aqua-button primary" type="button" onClick={() => setContactOpen(true)}>Get in touch <span aria-hidden="true">↗</span></button>
            <a className="aqua-button" href={profile.linkedin}>LinkedIn <span aria-hidden="true">↗</span></a>
          </nav>
          <p className="coming-soon">Projects, experiments, and a deeper look at my work are on the way.</p>
          </div>
        </div>
        <a className="dive-cue" href="#underwater">Scroll to dive <span aria-hidden="true">↓</span></a>
      </section>
      <section id="underwater" className="underwater-section" aria-label="Underwater scene">
        <a className="surface-return aqua-button" href="#main">Back to the surface <span aria-hidden="true">↑</span></a>
      </section>
      </main>
      <footer>
        <span>© {profile.copyrightYear} {profile.name}</span>
        <span className="photo-credits">
          <a href={environment.source}>Landscape: {environment.creator}</a>
          <a href={environment.underwater.source}>Underwater: {environment.underwater.creator}</a>
          <span>Public domain</span>
        </span>
      </footer>
      {contactOpen && <ContactPopout enhanced={enhanced} onClose={() => setContactOpen(false)} />}
    </>
  )
}

export default App
