import { useEffect, useRef, useState } from 'react'
import cone from './assets/saved-home-images/cone.webp'
import berryCup from './assets/banner/berry.webp'
import splashCup from './assets/banner/splash.webp'
import pistaCup from './assets/banner/pistachio-cup.webp'
import strawberry from './assets/saved-home-images/strawberry.webp'

// All pictures here have no background, so they can be shown big and burst out of the circle like the hero banner.
// w = width of the big picture (in design units, 390 = phone width), price is a placeholder: change it here.
const scoops = [
  { id: 'pista', name: 'Pista Crush', line: 'Roasted pistachio cream with a ribbon of berry.', price: 3500, bg: ['#eaf7d8', '#c9e8a4'], img: pistaCup, w: 270, alt: 'Scoopie cup of pistachio ice cream with berry sauce' },
  { id: 'splash', name: 'Cookie Splash', line: 'Cookies and cream under a chocolate splash.', price: 3800, bg: ['#ead6dc', '#c79aa8'], img: splashCup, w: 270, alt: 'Scoopie cup of cookies and cream with chocolate splash' },
  { id: 'berry', name: 'Berry Blast', line: 'Berry and cookie swirls in a creamy cup.', price: 3200, bg: ['#ffe9d6', '#ffc9a6'], img: berryCup, w: 270, alt: 'Scoopie cup with berry and cookie swirls' },
  { id: 'choco', name: 'Choco Swirl', line: 'Thick chocolate soft serve in a crisp cone.', price: 2800, bg: ['#ffe3ec', '#ffc2d4'], img: cone, w: 190, alt: 'Chocolate swirl ice cream cone' },
  { id: 'straw', name: 'Choco Berry', line: 'Dark chocolate cream with a fresh strawberry on top.', price: 3000, bg: ['#ffe0e8', '#ffb8c8'], img: strawberry, w: 240, alt: 'Chocolate strawberry treat' },
]

const N = scoops.length
const RING_STEP = 18 // degrees between flavours on the outer ring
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
        <div className="center">
          <div className="band" aria-hidden="true" />
          <div className="band-in" aria-hidden="true" />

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

          {scoops.map((s, i) => (
            <button key={s.id} className={`bead${i === front ? ' front' : ''}`} aria-label={`Show ${s.name}`} aria-current={i === front}
              onClick={() => pick(i)}
              style={{ '--a': `${offs[i] * RING_STEP}deg`, '--o': Math.abs(offs[i]) === 2 ? 0.7 : 1, background: grad(s.bg), transition: jumped(i) ? 'none' : undefined } as React.CSSProperties}>
              <img src={s.img} alt="" />
            </button>
          ))}
        </div>

        <div className="note" aria-live="polite">
          <div key={front} className="note-in">
            <h3>{cur.name}</h3>
            <p>{cur.line}</p>
          </div>
        </div>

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
