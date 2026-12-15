import { useEffect, useRef, useState } from 'react'
import cone from './assets/saved-home-images/cone.webp'
import berryCup from './assets/banner/berry-cup.webp'
import splashCup from './assets/banner/splash.webp'
import pistaCup from './assets/banner/pistachio-cup.webp'
import blueSplash from './assets/banner/blue-splash.webp'

// All pictures here have no background, so they can be shown big and burst out of the circle like the hero banner.
// w = width of the big picture (in design units, 390 = phone width), price is a placeholder: change it here.
const scoops = [
  { id: 'pista', name: 'Pista Crush', price: 3500, bg: ['#eaf7d8', '#c9e8a4'], img: pistaCup, w: 372, alt: 'Scoopie cup of pistachio ice cream with berry sauce' },
  { id: 'splash', name: 'Cookie Splash', price: 3800, bg: ['#ead6dc', '#c79aa8'], img: splashCup, w: 372, alt: 'Scoopie cup of cookies and cream with chocolate splash' },
  { id: 'berry', name: 'Berry Blast', price: 3200, bg: ['#ffe9d6', '#ffc9a6'], img: berryCup, w: 372, alt: 'Scoopie cup of vanilla ice cream with berry sauce and cookie pieces' },
  { id: 'choco', name: 'Choco Swirl', price: 2800, bg: ['#ffe3ec', '#ffc2d4'], img: cone, w: 300, alt: 'Chocolate swirl ice cream cone' },
  { id: 'blue', name: 'Blue Splash', price: 3000, bg: ['#e4eeff', '#a9c6ff'], img: blueSplash, w: 300, alt: 'Scoopie tub of vanilla ice cream with blue swirl and pistachios' },
]

const N = scoops.length
const RING_STEP = 22 // degrees between flavours on the outer ring: the 2nd one up or down sits near the top / bottom edge
const REST_MS = 2200 // how long the ring stands still on each flavour
const GLIDE_MS = 650 // how long it takes to glide on to the next one
const BEAD_REACH = 5 // how many places past the front flavour a bead keeps travelling, far outside the section
const BIG_STEP = 34 // degrees the big picture sweeps through when it changes
const grad = (bg: string[]) => `linear-gradient(160deg, ${bg[0]}, ${bg[1]})`

// Where flavour i sits relative to the front one: -2 .. 2
const offset = (i: number, rot: number) => {
  const d = (((i - rot) % N) + N) % N
  return d > N / 2 ? d - N : d
}

const mod = (a: number) => ((a % N) + N) % N
const smooth = (t: number) => t * t * (3 - 2 * t)

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

type Tween = { from: number; to: number; t0: number; dur: number }

export default function Orbit() {
  // Carousel: the ring rests on a flavour, glides to the next one, rests again.
  // rot is the ring's position while it glides (a smooth number); idx is the flavour it is heading for, so the big picture, name and price change the moment a glide starts.
  const [rot, setRot] = useState(0)
  const [idx, setIdx] = useState(0)
  const [bag, setBag] = useState<Record<string, number>>({})
  const front = mod(idx)
  const cur = scoops[front]
  const offs = scoops.map((_, i) => offset(i, idx))

  // A flavour that wraps from one end of the big picture's turn to the other must jump, not spin back through the others
  const last = useRef<number[] | null>(null)
  useEffect(() => { last.current = offs })
  const jumped = (i: number) => !!last.current && Math.abs(offs[i] - last.current[i]) > 2

  const root = useRef<HTMLElement>(null)
  const rotRef = useRef(0)
  const tween = useRef<Tween | null>(null)
  const nextAt = useRef(performance.now() + REST_MS)
  const visible = useRef(true)

  // Glide the ring to position `to`, then rest for REST_MS (plus extra) before moving on by itself
  const go = (to: number, extraRest = 0) => {
    const now = performance.now()
    const dur = GLIDE_MS * Math.min(2.2, Math.max(1, Math.abs(to - rotRef.current)) ** 0.6)
    tween.current = { from: rotRef.current, to, t0: now, dur }
    nextAt.current = now + dur + REST_MS + extraRest
    setIdx(to)
  }

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting })
    if (root.current) io.observe(root.current)
    let raf = 0
    const tick = (now: number) => {
      if (!visible.current) nextAt.current = Math.max(nextAt.current, now + REST_MS)
      else {
        const t = tween.current
        if (t) {
          const p = Math.min(1, (now - t.t0) / t.dur)
          const r = p >= 1 ? t.to : t.from + (t.to - t.from) * ease(p)
          if (p >= 1) tween.current = null
          rotRef.current = r
          setRot(r)
        } else if (!still && now >= nextAt.current) {
          go(Math.round(rotRef.current) - 1) // always down the ring, in the same order
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
  }, [])

  // Tapping a circle glides the ring until that flavour is at the front (the nearest way round), then rests a little longer
  const pick = (i: number) => go(i + N * Math.round((rotRef.current - i) / N), 1500)
  const add = () => setBag(b => ({ ...b, [cur.id]: (b[cur.id] || 0) + 1 }))

  return (
    <section className="orbit" aria-label="Pick a flavour" ref={root}>
      <div className="stage">
        <div className="ring" aria-hidden="true">
          <div className="band" />
          <div className="band-in" />
        </div>

        <div className="center">
          <div className="disc">
            {scoops.map((s, i) => (
              <div key={s.id} className="tint" style={{ background: grad(s.bg), opacity: i === front ? 1 : 0 }} />
            ))}
          </div>

          {/* Each flavour is a full-size turning layer, so its picture sweeps in along the curve and stays upright */}
          {scoops.map((s, i) => (
            <div key={s.id} className="layer" aria-hidden={i !== front}
              style={{ '--a': `${-offs[i] * BIG_STEP}deg`, '--w': `${s.w}`, opacity: offs[i] === 0 ? 1 : 0, transition: jumped(i) ? 'none' : undefined } as React.CSSProperties}>
              <img src={s.img} alt={i === front ? s.alt : ''} />
            </div>
          ))}

        </div>

        {/* The beads keep travelling along the ring and leave through the bottom (or top) edge of the section, so they come out of it instead of just changing in place.
            Each flavour is drawn at every ring position from -5 to 5, so one is always waiting just outside the edge to slide in. */}
        <div className="fade"><div className="ring">
          {scoops.flatMap((s, i) => {
            const raw = i - rot
            const items = []
            for (let m = Math.ceil((-BEAD_REACH - raw) / N); m <= Math.floor((BEAD_REACH - raw) / N); m++) {
              const pos = raw + N * m // ring position, 0 = front; changes smoothly every frame
              const near = Math.abs(pos)
              const real = near < N / 2 // the on-screen copy people can tap
              items.push(
                <button key={`${s.id}:${m}`} className={`bead${near < 0.5 ? ' front' : ''}`} aria-label={`Show ${s.name}`} aria-current={near < 0.5}
                  aria-hidden={!real} tabIndex={real ? 0 : -1}
                  onClick={() => pick(i)}
                  // the circle grows as it reaches the front, and shrinks again as it leaves
                  style={{ '--a': `${pos * RING_STEP}deg`, '--s': 0.88 + 0.36 * smooth(Math.max(0, 1 - near)), background: grad(s.bg) } as React.CSSProperties}>
                  <img src={s.img} alt="" />
                </button>
              )
            }
            return items
          })}
        </div></div>

        <h3 key={front} className="name" aria-live="polite">{cur.name}</h3>

        <div className="buy">
          <div key={front} className="price"><small>₦</small>{cur.price.toLocaleString('en-US')}</div>
          <button className="add" onClick={add} aria-label={`Add ${cur.name} for ₦${cur.price}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            Add
            {bag[cur.id] > 0 && <span className="count" aria-label={`${bag[cur.id]} added`}>{bag[cur.id]}</span>}
          </button>
        </div>
      </div>
    </section>
  )
}
