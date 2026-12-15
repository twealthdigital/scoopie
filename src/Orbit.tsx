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
const BEAD_REACH = 5 // how many places past the front flavour a bead keeps travelling, far outside the section
const BIG_STEP = 34 // degrees the big picture sweeps through when it changes
const grad = (bg: string[]) => `linear-gradient(160deg, ${bg[0]}, ${bg[1]})`

// Where flavour i sits relative to the front one: -2 .. 2
const offset = (i: number, rot: number) => {
  const d = (((i - rot) % N) + N) % N
  return d > N / 2 ? d - N : d
}

export default function Orbit() {
  const [rot, setRot] = useState(0) // grows or shrinks forever; the flavour in front is rot mod 5
  const [bag, setBag] = useState<Record<string, number>>({})
  const front = ((rot % N) + N) % N
  const cur = scoops[front]
  const offs = scoops.map((_, i) => offset(i, rot))

  // A flavour that wraps from one end of the ring to the other must jump, not spin back through the others
  const last = useRef<number[] | null>(null)
  useEffect(() => { last.current = offs })
  const jumped = (i: number) => !!last.current && Math.abs(offs[i] - last.current[i]) > 2

  // Rotate the ring so flavour i comes to the front, by the shortest way round
  const pick = (i: number) => setRot(r => r + offset(i, r))
  const add = () => setBag(b => ({ ...b, [cur.id]: (b[cur.id] || 0) + 1 }))

  return (
    <section className="orbit" aria-label="Pick a flavour">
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
              style={{ '--a': `${offs[i] * BIG_STEP}deg`, '--w': `${s.w}`, opacity: offs[i] === 0 ? 1 : 0, transition: jumped(i) ? 'none' : undefined } as React.CSSProperties}>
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
              const pos = raw + N * m // ring position, 0 = front; moves smoothly as the ring turns
              const real = Math.abs(pos) <= N / 2 // the on-screen copy people can tap
              items.push(
                <button key={`${s.id}:${m}`} className={`bead${pos === 0 ? ' front' : ''}`} aria-label={`Show ${s.name}`} aria-current={pos === 0}
                  aria-hidden={!real} tabIndex={real ? 0 : -1}
                  onClick={() => pick(i)}
                  style={{ '--a': `${pos * RING_STEP}deg`, background: grad(s.bg) } as React.CSSProperties}>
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
