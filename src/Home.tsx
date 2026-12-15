import { useState } from 'react'
import shadow from './assets/shadow.webp'
import scoopie from './assets/scoopie.webp'
import cream from './assets/cream.webp'
import drips from './assets/drips.webp'
import cone from './assets/saved-home-images/cone.webp'
import oreo from './assets/saved-home-images/oreo.webp'
import strawberry from './assets/saved-home-images/strawberry.webp'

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
          <div className="copy">
            <span className="tag">Fan favourite</span>
            <h2>Choco Swirl</h2>
            <p>Silky chocolate in a crunchy waffle cone</p>
          </div>
          <img src={cone} alt="Chocolate swirl ice cream cone" />
        </article>
        <article className="pick tall">
          <img src={oreo} alt="Oreo cream ice cream" />
          <h3>Oreo Cream</h3>
        </article>
        <article className="pick short">
          <img src={strawberry} alt="Strawberry choco ice cream" />
          <h3>Berry Choco</h3>
        </article>
      </section>
    </div>
  )
}
