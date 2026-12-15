import { useEffect, useState } from 'react'
import shadow from './assets/shadow.webp'
import scoopie from './assets/scoopie.webp'
import cream from './assets/cream.webp'
import drips from './assets/drips.webp'
import cone from './assets/saved-home-images/cone.webp'

export default function Home() {
  const [query, setQuery] = useState('')
  const [alerts, setAlerts] = useState(false)
  const [stuck, setStuck] = useState(false) // topbar turns white once the page scrolls

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="home">
      <header className={`topbar${stuck ? ' stuck' : ''}`}>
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
            <defs>
              <linearGradient id="choco-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#c4124a" />
                <stop offset="1" stopColor="#8a0529" />
              </linearGradient>
              <g id="choco-words" fontFamily="Anton, Impact, sans-serif" fontSize="80">
                <text x="0" y="69" textLength="140" lengthAdjust="spacingAndGlyphs">CHOCO</text>
                <text x="0" y="148" textLength="140" lengthAdjust="spacingAndGlyphs">SWIRL</text>
              </g>
            </defs>
            {[8, 7, 6, 5, 4, 3, 2, 1].map(i => (
              <use key={i} href="#choco-words" x={i} y={i} fill="#4a0418" stroke="#4a0418" strokeWidth="9" strokeLinejoin="round" />
            ))}
            <use href="#choco-words" fill="#fff" stroke="#fff" strokeWidth="9" strokeLinejoin="round" />
            <use href="#choco-words" fill="url(#choco-fill)" />
          </svg>
          <div className="pick-cone">
            <img src={cone} alt="Chocolate swirl ice cream cone" />
          </div>
        </article>
      </section>
    </div>
  )
}
