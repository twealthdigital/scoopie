// Fly an ice cream picture to the basket icon in the top bar. The picture lifts out of its place first, then arcs
// up to the icon while it shrinks. When it lands, the page hears a "cart:add" event (Home counts it and bounces the icon).
import { basket, type Product } from './basket'

const DURATION = 900
const STEPS = 28
const ease = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2)

export function flyToCart(el: Element | null | undefined, opts: { n?: number; dim?: boolean; item?: Product } = {}) {
  const n = opts.n ?? 1
  const landed = () => {
    if (opts.item) basket.add(opts.item, n) // counted when it lands
    window.dispatchEvent(new CustomEvent('cart:add', { detail: { n } }))
  }
  const target = document.querySelector<HTMLElement>('.topbar .cart')
  const src = el as HTMLImageElement | null | undefined
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const r = src?.getBoundingClientRect()
  if (!src || !target || still || !r || !r.width || !r.height) { landed(); return }

  const t = target.getBoundingClientRect()
  const x0 = r.left + r.width / 2, y0 = r.top + r.height / 2
  const x2 = t.left + t.width / 2, y2 = t.top + t.height / 2
  const x1 = x0 + (x2 - x0) * 0.15, y1 = y2 // up first, then bending in to the icon
  const end = 30 / Math.max(r.width, r.height)

  const fly = document.createElement('img')
  fly.src = src.currentSrc || src.src
  fly.alt = ''
  Object.assign(fly.style, {
    position: 'fixed', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`,
    objectFit: 'contain', pointerEvents: 'none', zIndex: '2147483000', willChange: 'transform, opacity',
    filter: 'drop-shadow(0 12px 14px rgba(144, 6, 46, .35))',
  })
  document.body.appendChild(fly)

  const frames: Keyframe[] = []
  for (let i = 0; i <= STEPS; i++) {
    const u = i / STEPS, e = ease(u), m = 1 - e
    const x = m * m * x0 + 2 * m * e * x1 + e * e * x2
    const y = m * m * y0 + 2 * m * e * y1 + e * e * y2
    const pop = 0.14 * Math.sin(Math.PI * Math.min(u * 2.4, 1)) // lifts out of its place first
    const s = 1 - e + e * end + pop
    frames.push({ transform: `translate(${x - x0}px, ${y - y0}px) rotate(${e * 16}deg) scale(${s})`, opacity: u > 0.9 ? (1 - u) * 10 * 0.8 + 0.2 : 1 })
  }
  const anim = fly.animate(frames, { duration: DURATION, easing: 'linear', fill: 'forwards' })
  if (opts.dim !== false) src.animate([{ opacity: 1 }, { opacity: 0.2, offset: 0.2 }, { opacity: 0.2, offset: 0.7 }, { opacity: 1 }], { duration: DURATION })
  anim.finished.then(() => { fly.remove(); landed() }, () => { fly.remove(); landed() })
}
