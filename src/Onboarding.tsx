import { useEffect, useRef, useState, PointerEvent } from 'react'
import lady from './assets/lady.webp'
import friends from './assets/friends.webp'
import date from './assets/date.webp'
import splash from './assets/splash.webp'

// pos = which part of the photo stays in view on narrow screens
const photos = [
  { src: lady, pos: '40% top', alt: 'A woman enjoying a cup of Scoopie Cream' },
  { src: friends, pos: '45% top', alt: 'Friends laughing over Scoopie Cream' },
  { src: date, pos: '55% top', alt: 'A couple sharing a Scoopie Cream sundae' },
  { src: splash, pos: '52% top', alt: 'A woman holding out a splashing cup of Scoopie Cream' },
]
const INTERVAL = 2000 // milliseconds between photos

export default function Onboarding({ playing, onStart }: { playing: boolean; onStart: () => void }) {
  const [{ now, prev }, setSlide] = useState({ now: 0, prev: 0 })
  const go = (i: number) => setSlide(s => (i === s.now ? s : { now: i, prev: s.now }))

  // Restarts after every change, so tapping a dot gives that photo its full time
  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => go((now + 1) % photos.length), INTERVAL)
    return () => clearTimeout(t)
  }, [now, playing])

  const [done, setDone] = useState(false)
  const knob = useRef<HTMLButtonElement>(null)
  const drag = useRef({ on: false, start: 0, x: 0, max: 0 })

  // Move the knob straight on the element: no React re-render while dragging
  const move = (x: number) => {
    drag.current.x = x
    knob.current!.style.transform = `translateX(${x}px)`
    knob.current!.parentElement!.style.setProperty('--x', `${x}px`) // length of the wine trail
    // Erase the label up to the middle of the knob
    knob.current!.parentElement!.style.setProperty('--cut', x > 0 ? `${x + 27}px` : '-40px')
  }
  const limit = () => knob.current!.parentElement!.clientWidth - knob.current!.offsetWidth - 12
  const finish = () => { move(limit()); setDone(true); setTimeout(onStart, 600) }

  const down = (e: PointerEvent) => {
    if (done) return
    knob.current!.setPointerCapture(e.pointerId)
    knob.current!.parentElement!.classList.add('dragging')
    drag.current = { on: true, start: e.clientX - drag.current.x, x: drag.current.x, max: limit() }
  }
  const drift = (e: PointerEvent) => {
    const d = drag.current
    if (d.on) move(Math.min(Math.max(e.clientX - d.start, 0), d.max))
  }
  const up = () => {
    const d = drag.current
    if (!d.on) return
    d.on = false
    knob.current!.parentElement!.classList.remove('dragging')
    if (d.x > d.max * 0.75) finish()
    else move(0)
  }

  return (
    <main className="onboard">
      <div className="frame">
        {photos.map((p, i) => (
          <img key={p.src} src={p.src} alt={i === now ? p.alt : ''} style={{ objectPosition: p.pos }}
            className={i === now ? 'now' : i === prev ? 'prev' : ''} />
        ))}
        <div className="copy">
          <h1>A scoop of pure joy</h1>
          <p>Creamy scoops, rich berry drizzle, made to make you smile.</p>
          <nav className="dots" aria-label="Photos">
            {photos.map((p, i) => (
              <button key={p.src} aria-label={`Show photo ${i + 1}`} aria-current={i === now} onClick={() => go(i)} />
            ))}
          </nav>
          <div className="track">
            <i className="trail" aria-hidden="true" />
            <span role="status" className={done ? 'done' : ''}>{done ? 'Welcome to Scoopie!' : 'Slide to get started'}</span>
            <button ref={knob} aria-label="Get started" onPointerDown={down} onPointerMove={drift}
              onPointerUp={up} onPointerCancel={up}
              onClick={e => { if (e.detail === 0) finish() }}>{done ? <i className="spin" /> : '»'}</button>
          </div>
        </div>
      </div>
    </main>
  )
}
