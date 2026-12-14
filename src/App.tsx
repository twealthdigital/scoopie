import { useCallback, useState } from 'react'
import Intro from './Intro'
import logoUrl from './assets/logo.svg'

// Edit your flavours and prices here
const flavours = [
  { name: 'Strawberry swirl', price: 1500, color: '#f28cb5' },
  { name: 'Vanilla milk', price: 1200, color: '#fde3bb' },
  { name: 'Mango burst', price: 1500, color: '#fca52e' },
  { name: 'Berry cherry', price: 1800, color: '#90062e' },
  { name: 'Chocolate fudge', price: 1700, color: '#6b3a2a' },
  { name: 'Mint chip', price: 1600, color: '#9fdcc0' },
]
type Flavour = (typeof flavours)[number]
const naira = (n: number) => '₦' + n.toLocaleString()

export default function App() {
  const [intro, setIntro] = useState(true)
  const [cup, setCup] = useState<Flavour[]>([])
  const [ordered, setOrdered] = useState(false)
  const done = useCallback(() => setIntro(false), [])
  const total = cup.reduce((sum, f) => sum + f.price, 0)

  if (intro) return <Intro onDone={done} />

  const add = (f: Flavour) => { setOrdered(false); setCup([...cup, f]) }

  return (
    <main>
      <header>
        <img src={logoUrl} alt="Scoopie Cream" />
        <button className="link" onClick={() => setIntro(true)}>Replay intro</button>
      </header>
      <h1>Build your cup</h1>
      <p>Pick up to three scoops.</p>
      <div className="shop">
        <ul>
          {flavours.map(f => (
            <li key={f.name}>
              <span className="ball" style={{ background: f.color }} />
              <b>{f.name}</b>
              <span>{naira(f.price)}</span>
              <button disabled={cup.length >= 3} onClick={() => add(f)}>Add scoop</button>
            </li>
          ))}
        </ul>
        <aside>
          <div className="stack">
            {cup.map((f, i) => (
              <button key={i} className="scoop" style={{ background: f.color }}
                aria-label={'Remove ' + f.name}
                onClick={() => setCup(cup.filter((_, x) => x !== i))} />
            ))}
            <div className="cone" />
          </div>
          <p>{cup.length ? 'Tap a scoop to remove it.' : 'Your cone is empty. Add a scoop.'}</p>
          <h2>{naira(total)}</h2>
          <button disabled={!cup.length} onClick={() => { setOrdered(true); setCup([]) }}>Place order</button>
          {ordered && <p role="status">Order placed! (demo only)</p>}
        </aside>
      </div>
    </main>
  )
}
