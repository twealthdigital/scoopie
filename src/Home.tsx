import { useRef, useState } from 'react'
import cone from './assets/cone.webp'
import treat from './assets/treat.webp'
import shadow from './assets/shadow.webp'
import scoopie from './assets/scoopie.webp'
import cream from './assets/cream.webp'
import drips from './assets/drips.webp'
import pistachio from './assets/flavours/pistachio.webp'
import cookies from './assets/flavours/cookies.webp'
import vanilla from './assets/flavours/vanilla.webp'
import strawberry from './assets/flavours/strawberry.webp'
import oreo from './assets/flavours/oreo.webp'
import neapolitan from './assets/flavours/neapolitan.webp'

const flavours = [
  ['Pistachio', pistachio], ['Cookies', cookies], ['Vanilla', vanilla],
  ['Strawberry', strawberry], ['Oreo', oreo], ['Neapolitan', neapolitan],
]

// Chocolate drops that fly outward from behind the cone: angle, distance, size
const drops = Array.from({ length: 14 }, (_, i) => ({
  '--a': `${i * 26}deg`, '--d': `${34 + (i % 3) * 8}vmin`, '--s': `${8 + (i % 4) * 5}px`,
}) as React.CSSProperties)

const hour = new Date().getHours()
const moment = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'

export default function Home() {
  const next = useRef<HTMLElement>(null)
  const [burst, setBurst] = useState(0)
  const tap = () => {
    setBurst(b => b + 1) // replays the explosion
    setTimeout(() => next.current?.scrollIntoView({ behavior: 'smooth' }), 450)
  }

  return (
    <div className="home">
      <header className="brand" role="img" aria-label="Scoopie Cream">
        {[shadow, scoopie, cream, drips].map(src => <img key={src} src={src} alt="" />)}
      </header>

      <section className="hero">
        <ul className="flavours" aria-label="Our flavours">
          {flavours.map(([name, src]) => (
            <li key={name}><img src={src} alt="" /><span>{name}</span></li>
          ))}
        </ul>
        <h1>Make a<br />mess.</h1>
        <div className="boom" key={burst}>
          <i className="ring" />
          {drops.map((d, i) => <i key={i} className="drop" style={d} />)}
          <img src={cone} alt="Chocolate soft-serve cone in a splash of chocolate" />
        </div>
        <div className="foot">
          <p>Thick chocolate swirls, zero table manners.</p>
          <button className="scoop-btn" onClick={tap}>
            <span>Get my<br />{moment}<br />treat</span>
          </button>
        </div>
      </section>

      <section className="treat" ref={next}>
        <img src={treat} alt="A woman tasting a cherry cookie Scoopie Cream cup" loading="lazy" />
        <div>
          <h2>Cherry cookie blowout</h2>
          <p>Cream, cherry drizzle and cookie chunks, piled past the rim.</p>
        </div>
      </section>
    </div>
  )
}
