import { useState } from 'react'
import shadow from './assets/shadow.webp'
import scoopie from './assets/scoopie.webp'
import cream from './assets/cream.webp'
import drips from './assets/drips.webp'
import cone from './assets/saved-home-images/cone.webp'

export default function Home() {
  const [query, setQuery] = useState('')
  const [alerts, setAlerts] = useState(false)

  return (
    <div className="home">
      <header className="topbar">
        <div className="brand" role="img" aria-label="Scoopie Cream">
          {[shadow, scoopie, cream, drips].map(src => <img key={src} src={src} alt="" />)}
        </div>
        <label className="search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
          <input type="search" placeholder="Search flavours" aria-label="Search flavours" value={query} onChange={e => setQuery(e.target.value)} />
        </label>
        <button className="bell" aria-label="Notifications" aria-expanded={alerts} onClick={() => setAlerts(!alerts)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 8H4c0-1 2-2 2-8M10 21h4" /></svg>
        </button>
        {alerts && <div className="alerts" role="status">No notifications yet.</div>}
      </header>

      <section className="picks" aria-label="Featured flavours">
        <article className="pick big">
          <svg className="pick-title" viewBox="0 0 140 150" preserveAspectRatio="none" role="img" aria-label="Choco Swirl">
            <g fontFamily="Anton, Impact, sans-serif" fontSize="80">
              <g fill="#ffc2d4" transform="translate(3 3)">
                <text x="0" y="69" textLength="140" lengthAdjust="spacingAndGlyphs">CHOCO</text>
                <text x="0" y="148" textLength="140" lengthAdjust="spacingAndGlyphs">SWIRL</text>
              </g>
              <g fill="#90062e">
                <text x="0" y="69" textLength="140" lengthAdjust="spacingAndGlyphs">CHOCO</text>
                <text x="0" y="148" textLength="140" lengthAdjust="spacingAndGlyphs">SWIRL</text>
              </g>
            </g>
          </svg>
          <div className="pick-cone">
            <img src={cone} alt="Chocolate swirl ice cream cone" />
          </div>
        </article>
      </section>
    </div>
  )
}
