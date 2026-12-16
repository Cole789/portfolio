import { profile } from './content/profile'
import './styles/global.css'

function App() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="landscape" aria-hidden="true">
        <div className="sun" />
        <div className="cloud cloud-one" />
        <div className="cloud cloud-two" />
        <div className="hill hill-back" />
        <div className="hill hill-front" />
        <div className="ocean" />
      </div>
      <header className="site-header">
        <a className="monogram" href="#main" aria-label="Coleman Donahue home">CD<span>✦</span></a>
        <a className="header-link" href={profile.github}>GitHub <span aria-hidden="true">↗</span></a>
      </header>
      <main id="main" className="hero">
        <div className="glass-panel">
          <p className="eyebrow"><span className="status-dot" /> Portfolio in progress</p>
          <h1>{profile.name}</h1>
          <p className="headline">{profile.headline}</p>
          <p className="intro">{profile.introduction}</p>
          <nav className="contact-links" aria-label="Connect with Coleman">
            <a className="button primary" href={`mailto:${profile.email}`}>Get in touch <span aria-hidden="true">↗</span></a>
            <a className="button" href={profile.linkedin}>LinkedIn <span aria-hidden="true">↗</span></a>
          </nav>
          <p className="coming-soon">Projects, experiments, and a deeper look at my work are on the way.</p>
        </div>
        <p className="horizon-label" aria-hidden="true">A little curiosity. An ocean of possibilities.</p>
      </main>
      <footer>© {profile.copyrightYear} {profile.name}</footer>
    </>
  )
}

export default App
