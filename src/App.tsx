import { lazy, Suspense, useEffect, useState } from 'react'
import { ContactPopout } from './components/ContactPopout'
import { ProjectPopout } from './components/ProjectPopout'
import { useGlassTilt } from './components/useGlassTilt'
import { profile } from './content/profile'
import { about, education, experience, projects, skillGroups, type Project } from './content/portfolio'
import { getVoyage, stages } from './scene/depth'
import { PIDPlayground } from './sections/PIDPlayground'
import './styles/global.css'

const VoyageScene = lazy(() => import('./scene/VoyageScene'))

function App() {
  const [contact, setContact] = useState(false)
  const [project, setProject] = useState<Project | null>(null)
  const [active, setActive] = useState(0)
  const [motion, setMotion] = useState(true)
  const tilt = useGlassTilt()

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const voyage = getVoyage()
      setActive(voyage.index)
      document.documentElement.dataset.stage = String(voyage.index)
      document.documentElement.style.setProperty('--dive-progress', String(voyage.progress / 7))
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue) }
  }, [])

  const panel = (extra = '') => ({ className: `stage-glass liquid-surface ${extra}`, 'data-liquid': true, ...tilt })
  return <>
    <a className="skip-link" href="#home">Skip to content</a>
    <div className="world-fallback" aria-hidden="true" />
    <Suspense fallback={null}><VoyageScene /></Suspense>
    <header className="site-header"><a className="monogram" href="#home" aria-label="Coleman Donahue home">CD</a><div className="header-actions"><button className="header-link" type="button" aria-pressed={!motion} onClick={()=>{const next=!motion;setMotion(next);document.documentElement.dataset.sceneMotion=next?'playing':'paused';document.dispatchEvent(new Event('scene-motion'))}}>{motion?'Pause scene':'Play scene'}</button><a className="header-link" href={profile.github}>GitHub ↗</a></div></header>
    <nav className="depth-nav" aria-label="Explore by depth"><span className="depth-track" />{stages.map((stage, i) => <a key={stage.id} href={`#${stage.id}`} aria-label={stage.label} aria-current={active === i ? 'location' : undefined}><span className="depth-orb" /><span className="depth-label">{stage.label}</span></a>)}</nav>
    <main id="main">
      <section id="home" className="depth-stage home-stage" aria-labelledby="home-title">
        <div {...panel('hero-glass')}><div className="glass-content"><p className="window-caption">Robotics · Autonomy · Computer Science</p><h1 id="home-title">Coleman E.<br /><em>Donahue</em></h1><p className="headline">{profile.headline}</p><p className="intro">{profile.introduction}</p><nav className="contact-links" aria-label="Explore my work"><a className="aqua-button primary" href="#projects">Explore projects ↓</a><button className="aqua-button" onClick={() => setContact(true)}>Get in touch ↗</button></nav></div></div>
        <a className="dive-cue" href="#about">Dive beneath the surface <span aria-hidden="true">↓</span></a>
      </section>
      <section id="about" className="depth-stage" aria-labelledby="about-title"><div {...panel()}><div className="glass-content"><p className="window-caption">01 · Through the surface</p><h2 id="about-title">Curiosity, with<br /><em>a control loop.</em></h2>{about.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div></div></section>
      <section id="education" className="depth-stage" aria-labelledby="education-title"><div {...panel()}><div className="glass-content"><p className="window-caption">02 · Sunlit water</p><h2 id="education-title">A foundation<br />for what’s next.</h2><p className="education-school">{education.institution}</p><p>{education.degree}<br />Minors in {education.minors}</p><p className="detail-line">Expected {education.expected} · {education.location}</p></div></div></section>
      <section id="projects" className="depth-stage projects-stage" aria-labelledby="projects-title"><div className="section-heading"><p className="window-caption">03 · Open water</p><h2 id="projects-title">Built to explore.</h2><p>Open a capsule to look inside.</p></div><div className="project-capsules">{projects.map((item, i) => <button className="project-capsule" data-capsule={i} key={item.id} onClick={() => setProject(item)}><span className="capsule-symbol" aria-hidden="true">{['A', '✦', 'C', 'V'][i]}</span><strong>{item.title}</strong><span>{item.tag}</span></button>)}</div></section>
      <section id="experience" className="depth-stage" aria-labelledby="experience-title"><div {...panel()}><div className="glass-content"><p className="window-caption">04 · Blue water</p><h2 id="experience-title">Engineering.<br />And showing up.</h2><ol className="experience-timeline">{experience.map(item => <li key={item.role}><span>{item.dates}</span><h3>{item.role}</h3><p>{item.organization}</p><p>{item.summary}</p></li>)}</ol></div></div></section>
      <section id="skills" className="depth-stage" aria-labelledby="skills-title"><div {...panel('skills-panel')}><div className="glass-content"><p className="window-caption">05 · The twilight</p><h2 id="skills-title">Connected<br />by curiosity.</h2><div className="skill-groups">{skillGroups.map(group => <div key={group.title}><h3>{group.title}</h3><p>{group.skills.join(' · ')}</p></div>)}</div></div></div></section>
      <section id="contact" className="depth-stage" aria-labelledby="contact-heading"><div {...panel()}><div className="glass-content"><p className="window-caption">06 · The deep</p><h2 id="contact-heading">What could<br />we build?</h2><p>Let’s talk robotics, autonomy, and ideas worth bringing to life.</p><a className="email-link" href={`mailto:${profile.email}`}>{profile.email}</a><nav className="contact-links" aria-label="Contact"><a className="aqua-button primary" href={profile.linkedin}>LinkedIn ↗</a><a className="aqua-button" href={profile.github}>GitHub ↗</a></nav></div></div></section>
      <section id="playground" className="depth-stage floor-stage" aria-labelledby="playground-title"><div {...panel('playground-panel')}><div className="glass-content"><p className="window-caption">07 · Ocean floor</p><h2 id="playground-title">Engineering<br />Playground.</h2><p>Try a feedback loop. Change the gains and watch the system respond.</p><PIDPlayground /></div></div><a className="surface-return" href="#home">Return to the surface ↑</a></section>
    </main>
    <footer><span>© {profile.copyrightYear} {profile.name}</span><a href={`${import.meta.env.BASE_URL}assets/ATTRIBUTION.md`}>Photography &amp; CC0 texture credits</a></footer>
    {contact && <ContactPopout onClose={() => setContact(false)} />}
    {project && <ProjectPopout project={project} onClose={() => setProject(null)} />}
  </>
}
export default App
