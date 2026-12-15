import { useEffect, useRef } from 'react'
import { drawPour } from './pour'

export default function Drip({ play }: { play: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!, c = canvas.getContext('2d')!
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0, start = 0
    const tick = (now: number) => {
      start ||= now
      const t = still ? 10 : play ? (now - start) / 1000 : 0
      const { clientWidth: w, clientHeight: h } = canvas
      const scale = Math.min(devicePixelRatio, 2)
      if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
        canvas.width = Math.round(w * scale)
        canvas.height = Math.round(h * scale)
      }
      c.setTransform(scale, 0, 0, scale, 0, 0)
      drawPour(c, w, h, t)
      if (t < 3.5) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [play])

  return <canvas ref={ref} className="pour" aria-hidden="true" />
}
