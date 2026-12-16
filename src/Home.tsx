import { useEffect, useRef, useState } from 'react'
import Cart from './Cart'
import { useBasket } from './basket'
import shadow from './assets/shadow.webp'
import scoopie from './assets/scoopie.webp'
import cream from './assets/cream.webp'
import drips from './assets/drips.webp'
import cone from './assets/saved-home-images/cone.webp'
import berry from './assets/banner/berry.webp'
import splash from './assets/banner/splash.webp'
import pistachio from './assets/banner/pistachio-cup.webp'
import Orbit from './Orbit'
import Shop from './Shop'
import Offers from './Offers'
import NavBar from './NavBar'

const BANNER_MS = 3500 // time each flavour stays on the banner

type Slide = { id: string; words: string[]; bg: string[]; fill: string[]; edge: string; img: string; kind: 'cutout' | 'cup' | 'photo'; alt: string; size?: { h: number; t: number; r: number } }

// bg = tile gradient, fill = letter gradient, edge = the 3D edge colour of the letters
const slides: Slide[] = [
  { id: 'choco', words: ['CHOCO', 'SWIRL'], bg: ['#ffe3ec', '#ffc2d4'], fill: ['#c4124a', '#8a0529'], edge: '#4a0418', img: cone, kind: 'cutout', alt: 'Chocolate swirl ice cream cone' },
  { id: 'berry', words: ['BERRY', 'BLAST'], bg: ['#ffe9d6', '#ffc9a6'], fill: ['#a3123b', '#5e0720'], edge: '#2f0210', img: berry, kind: 'cup', size: { h: 292, t: 6, r: -26 }, alt: 'Scoopie cup with berry and cookie swirls' },
  { id: 'splash', words: ['COOKIE', 'SPLASH'], bg: ['#ead6dc', '#c79aa8'], fill: ['#a3123b', '#5e0720'], edge: '#2f0210', img: splash, kind: 'cup', size: { h: 315, t: 40, r: -22 }, alt: 'Scoopie cup of cookies and cream with chocolate splash' },
  { id: 'pista', words: ['PISTA', 'CRUSH'], bg: ['#eaf7d8', '#c9e8a4'], fill: ['#6a9a1f', '#38600e'], edge: '#1d3306', img: pistachio, kind: 'cup', size: { h: 315, t: 40, r: -22 }, alt: 'Scoopie cup of pistachio ice cream with berry sauce' },
]

function Title({ sl }: { sl: Slide }) {
  const fill = `fill-${sl.id}`, words = `words-${sl.id}`
  return (
    <svg className="pick-title" viewBox="0 0 140 150" preserveAspectRatio="none" role="img" aria-label={sl.words.join(' ')}>
      <defs>
        <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sl.fill[0]} />
          <stop offset="1" stopColor={sl.fill[1]} />
        </linearGradient>
        <g id={words} fontFamily="Anton, Impact, sans-serif" fontSize="80">
          <text x="0" y="69" textLength="140" lengthAdjust="spacingAndGlyphs">{sl.words[0]}</text>
          <text x="0" y="148" textLength="140" lengthAdjust="spacingAndGlyphs">{sl.words[1]}</text>
        </g>
      </defs>
      {[8, 7, 6, 5, 4, 3, 2, 1].map(i => (
        <use key={i} href={`#${words}`} x={i} y={i} fill={sl.edge} stroke={sl.edge} strokeWidth="9" strokeLinejoin="round" />
      ))}
      <use href={`#${words}`} fill="#fff" stroke="#fff" strokeWidth="9" strokeLinejoin="round" />
      <use href={`#${words}`} fill={`url(#${fill})`} />
    </svg>
  )
}

export default function Home() {
  const [query, setQuery] = useState('')
  const [alerts, setAlerts] = useState(false)
  const [away, setAway] = useState(false) // the basket view is open: the nav slides out of the way
  const [cartOpen, setCartOpen] = useState(false)
  const count = useBasket().length // how many different products are in the basket, not how many pieces
  const cartBtn = useRef<HTMLButtonElement>(null)
  const [stuck, setStuck] = useState(false) // topbar turns white once the page scrolls

  const [{ now, prev }, setSlide] = useState({ now: 0, prev: -1 })
  const go = (i: number) => setSlide(s => (i === s.now ? s : { now: i, prev: s.now }))
  const state = (i: number) => (i === now ? 'on' : i === prev ? 'off' : '')

  // The timer restarts after every change, so tapping a dot gives that flavour its full time
  useEffect(() => {
    const t = setTimeout(() => go((now + 1) % slides.length), BANNER_MS)
    return () => clearTimeout(t)
  }, [now])

  useEffect(() => {
    const on = () => {
      cartBtn.current?.animate([{ transform: 'none' }, { transform: 'scale(1.25) rotate(-10deg)', offset: 0.35 }, { transform: 'scale(.94) rotate(5deg)', offset: 0.65 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' })
    }
    window.addEventListener('cart:add', on)
    return () => window.removeEventListener('cart:add', on)
  }, [])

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
        <button ref={cartBtn} className="cart" aria-label={count ? `Basket, ${count} ${count === 1 ? 'product' : 'products'}` : 'Basket'} aria-haspopup="dialog" onClick={() => setCartOpen(true)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.2l2.1 10.2a1.6 1.6 0 0 0 1.6 1.3h7.6a1.6 1.6 0 0 0 1.6-1.2L20 8H6.2" /><circle cx="9.5" cy="19.3" r="1.3" /><circle cx="16.5" cy="19.3" r="1.3" /></svg>
          {count > 0 && <span key={count} className="cart-count" aria-hidden="true">{count}</span>}
        </button>
        <button className="bell" aria-label="Notifications" aria-expanded={alerts} onClick={() => setAlerts(!alerts)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 8H4c0-1 2-2 2-8M10 21h4" /></svg>
        </button>
        {alerts && <div className="alerts" role="status">No notifications yet.</div>}
      </header>

      <section className="picks" aria-label="Featured flavours">
        <div className="pick big">
          <div className="bgs">
            {slides.map((sl, i) => (
              <div key={sl.id} className={`bg ${state(i)}`} style={{ background: `linear-gradient(160deg, ${sl.bg[0]}, ${sl.bg[1]})` }} />
            ))}
          </div>
          {slides.map((sl, i) => (
            <div key={sl.id} className={`slide ${state(i)}`} aria-hidden={i !== now}>
              <Title sl={sl} />
              <div className={sl.kind === 'cutout' ? 'pick-cone' : sl.kind === 'cup' ? 'pick-cup' : 'pick-photo'}
                style={sl.size ? { '--h': `${sl.size.h}px`, '--t': `${sl.size.t}px`, '--r': `${sl.size.r}px` } as React.CSSProperties : undefined}>
                <img src={sl.img} alt={sl.alt} />
              </div>
            </div>
          ))}
        </div>
        <nav className="dots" aria-label="Featured flavours">
          {slides.map((sl, i) => (
            <button key={sl.id} aria-label={`Show ${sl.words.join(' ')}`} aria-current={i === now} onClick={() => go(i)} />
          ))}
        </nav>
      </section>

      <h2 className="section-title" data-section="flavours">Flavours</h2>
      <Orbit onDetail={setAway} />
      <Shop onDetail={setAway} />
      <Offers />
      <NavBar away={away || cartOpen} />
      <Cart open={cartOpen} onClose={() => { setCartOpen(false); cartBtn.current?.focus({ preventScroll: true }) }} />
    </div>
  )
}
