import { useEffect, useRef, useState } from 'react'
import circlePista from './assets/saved-home-images/pistachio.webp'
import circleCookies from './assets/saved-home-images/cookies.webp'
import circleStrawberry from './assets/saved-home-images/strawberry.webp'
import circleOreo from './assets/saved-home-images/oreo.webp'
import circleNeapolitan from './assets/saved-home-images/neapolitan.webp'
import bigPista from './assets/saved-home-images/pistachio-banner.webp'
import bigCookies from './assets/saved-home-images/cookies-banner.webp'

// small = picture on the outer ring, big = picture on the large circle (sharper where we have a bigger file)
const scoops = [
  { id: 'pista', name: 'Pista Crush', line: 'Roasted pistachio cream with a ribbon of berry.', tint: '#e8f5d8', small: circlePista, big: bigPista, alt: 'Pistachio ice cream cup' },
  { id: 'cookies', name: 'Cookie Splash', line: 'Cookies and cream under a chocolate splash.', tint: '#efeff0', small: circleCookies, big: bigCookies, alt: 'Cookies and cream ice cream cup' },
  { id: 'berry', name: 'Choco Berry', line: 'Dark chocolate cream with a fresh strawberry on top.', tint: '#ffe0e8', small: circleStrawberry, big: circleStrawberry, alt: 'Chocolate strawberry treat' },
  { id: 'crumble', name: 'Cookie Crumble', line: 'Silky cream swirled with crunchy cookie bits.', tint: '#f1e6df', small: circleOreo, big: circleOreo, alt: 'Cookie cream treat' },
  { id: 'neo', name: 'Neapolitan Pop', line: 'Strawberry, vanilla and chocolate in one swirl.', tint: '#fed3fa', small: circleNeapolitan, big: circleNeapolitan, alt: 'Neapolitan treat' },
]

const N = scoops.length
const RING_STEP = 18 // degrees between flavours on the outer ring
const BIG_STEP = 34 // degrees the big picture sweeps through when it changes

// Where flavour i sits relative to the front one: -2 .. 2
const offset = (i: number, rot: number) => {
  const d = (((i - rot) % N) + N) % N
  return d > N / 2 ? d - N : d
}

export default function Orbit() {
  const [rot, setRot] = useState(0) // grows or shrinks forever; the flavour in front is rot mod 5
  const front = ((rot % N) + N) % N
  const offs = scoops.map((_, i) => offset(i, rot))

  // A flavour that wraps from one end of the ring to the other must jump, not spin back through the others
  const last = useRef<number[] | null>(null)
  useEffect(() => { last.current = offs })
  const jumped = (i: number) => !!last.current && Math.abs(offs[i] - last.current[i]) > 2

  // Rotate the ring so flavour i comes to the front, by the shortest way round
  const pick = (i: number) => setRot(r => r + offset(i, r))

  return (
    <section className="orbit" aria-label="Pick a flavour">
      <div className="stage">
        <div className="center">
          <div className="band" aria-hidden="true" />
          <div className="band-in" aria-hidden="true" />

          <div className="disc">
            {scoops.map((s, i) => (
              <div key={s.id} className="layer" aria-hidden={i !== front}
                style={{ '--a': `${offs[i] * BIG_STEP}deg`, background: s.tint, opacity: offs[i] === 0 ? 1 : 0, transition: jumped(i) ? 'none' : undefined } as React.CSSProperties}>
                <img src={s.big} alt={i === front ? s.alt : ''} />
              </div>
            ))}
          </div>

          {scoops.map((s, i) => (
            <button key={s.id} className={`bead${i === front ? ' front' : ''}`} aria-label={`Show ${s.name}`} aria-current={i === front}
              onClick={() => pick(i)}
              style={{ '--a': `${offs[i] * RING_STEP}deg`, '--o': Math.abs(offs[i]) === 2 ? 0.7 : 1, background: s.tint, transition: jumped(i) ? 'none' : undefined } as React.CSSProperties}>
              <img src={s.small} alt="" />
            </button>
          ))}
        </div>

        <div className="note" aria-live="polite">
          <div key={front} className="note-in">
            <h3>{scoops[front].name}</h3>
            <p>{scoops[front].line}</p>
          </div>
        </div>

        <div className="arrows">
          <button aria-label="Previous flavour" onClick={() => setRot(r => r - 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
          </button>
          <button aria-label="Next flavour" onClick={() => setRot(r => r + 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
          </button>
        </div>
      </div>
    </section>
  )
}
