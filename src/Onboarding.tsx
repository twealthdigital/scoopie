import { useRef, useState, PointerEvent } from 'react'
import lady from './assets/lady.webp'

export default function Onboarding() {
  const [done, setDone] = useState(false)
  const knob = useRef<HTMLButtonElement>(null)
  const drag = useRef({ on: false, start: 0, x: 0, max: 0 })

  // Move the knob straight on the element: no React re-render while dragging
  const move = (x: number) => {
    drag.current.x = x
    knob.current!.style.transform = `translateX(${x}px)`
    // Erase the label up to the middle of the knob
    knob.current!.parentElement!.style.setProperty('--cut', x > 0 ? `${x + 27}px` : '-40px')
  }
  const limit = () => knob.current!.parentElement!.clientWidth - knob.current!.offsetWidth - 12
  const finish = () => { move(limit()); setDone(true) }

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
        <img src={lady} alt="A woman enjoying a cup of Scoopie Cream" />
        <div className="copy">
          <h1>A scoop of pure joy</h1>
          <p>Creamy scoops, rich berry drizzle, made to make you smile.</p>
          <div className="track">
            <span role="status" className={done ? 'done' : ''}>{done ? 'Welcome to Scoopie!' : 'Slide to get started'}</span>
            <button ref={knob} aria-label="Get started" onPointerDown={down} onPointerMove={drift}
              onPointerUp={up} onPointerCancel={up}
              onClick={e => { if (e.detail === 0) finish() }}>»</button>
          </div>
        </div>
      </div>
    </main>
  )
}
