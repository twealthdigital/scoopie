import { useEffect, useRef, useState } from 'react'
import shadow from './assets/shadow.webp'
import scoopie from './assets/scoopie.webp'
import cream from './assets/cream.webp'
import drips from './assets/drips.webp'
import Drip from './Drip'

const layers = { shadow, scoopie, cream, drips }

export default function Intro({ onDone }: { onDone: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [play, setPlay] = useState(false)
  const [leave, setLeave] = useState(false)

  // Start only once every layer is decoded, so the first frames don't stutter
  useEffect(() => {
    const imgs = Array.from(box.current!.querySelectorAll('img'))
    Promise.all(imgs.map(i => i.decode().catch(() => {}))).then(() => setPlay(true))
  }, [])

  useEffect(() => {
    if (!play) return
    const a = setTimeout(() => setLeave(true), 4500)
    const b = setTimeout(onDone, 4950)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [play, onDone])

  return (
    <div className={`intro${play ? ' play' : ''}${leave ? ' leave' : ''}`} onClick={onDone}>
      <Drip play={play} />
      <div className="logo" ref={box} role="img" aria-label="Scoopie Cream">
        {Object.entries(layers).map(([name, src]) => <img key={name} className={name} src={src} alt="" />)}
      </div>
    </div>
  )
}
