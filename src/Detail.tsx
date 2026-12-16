import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { flyToCart } from './cart'

export type Item = { id: string; name: string; price: number; bg: string[]; img: string; alt: string; about: string }
type Props = {
  item: Item
  from: DOMRect // where the big picture was on the page when it was tapped
  getSource: () => DOMRect | null // where it is now, so it can fly back to exactly that spot
  onAdd: (n: number) => void
  onClosed: () => void // the picture has landed back: the page can take over again
}

// The "add to basket" view. The tapped picture is the same picture here: it flies from its place on the page up onto the card,
// then the name, text, price and button come in one after another. Closing plays it backwards.
const FLY_IN = { ms: 720, delay: 180, ease: 'cubic-bezier(.22, 1, .36, 1)' } // the delay lets the nav get out of the way first
const FLY_OUT = { ms: 600, delay: 80, ease: 'cubic-bezier(.5, 0, .15, 1)' }

export default function Detail({ item, from, getSource, onAdd, onClosed }: Props) {
  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const rest = useRef({ x: 0, y: 0, w: 1, h: 1 }) // the picture's resting place on the card, in screen coordinates
  const busy = useRef(false)
  const still = useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  const inverse = (r: DOMRect | { left: number; top: number; width: number; height: number }) => {
    const t = rest.current
    return `translate(${r.left - t.x}px, ${r.top - t.y}px) scale(${r.width / t.w}, ${r.height / t.h})`
  }

  // Put the picture on the card, then fly it there from where it was
  useLayoutEffect(() => {
    const r = root.current!, c = card.current!, im = img.current!
    // No card: the picture is the hero. It is drawn very large (bleeding off both sides), standing on the text below it,
    // and the area it fills is whatever space is left above the name.
    const aspect = from.width / from.height
    const rw = r.clientWidth
    const w = Math.min(rw * 1.3, c.offsetHeight * 1.05 * aspect)
    const h = w / aspect
    const left = (rw - w) / 2
    const top = c.offsetTop + c.offsetHeight - h
    Object.assign(im.style, { left: `${left}px`, top: `${top}px`, width: `${w}px`, height: `${h}px` })
    const box = r.getBoundingClientRect()
    rest.current = { x: box.left + left, y: box.top + top, w, h }
    const fly = im.animate([{ transform: inverse(from) }, { transform: 'none' }],
      { duration: still.current ? 1 : FLY_IN.ms, delay: still.current ? 0 : FLY_IN.delay, easing: FLY_IN.ease, fill: 'both' })
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => { setOpen(true); back.current?.focus({ preventScroll: true }) }))
    return () => { fly.cancel(); cancelAnimationFrame(raf) }
  }, [])

  const close = () => {
    if (busy.current) return
    busy.current = true
    setClosing(true)
    const to = getSource() ?? from
    const fly = img.current!.animate([{ transform: 'none' }, { transform: inverse(to) }],
      { duration: still.current ? 1 : FLY_OUT.ms, delay: still.current ? 0 : FLY_OUT.delay, easing: FLY_OUT.ease, fill: 'forwards' })
    fly.finished.then(onClosed, () => {})
  }

  // The page behind stays where it is while the view is open
  useEffect(() => {
    const html = document.documentElement, prev = html.style.overflow
    html.style.overflow = 'hidden'
    return () => { html.style.overflow = prev }
  }, [])

  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })

  // The button squeezes down to a round tick, holds a moment, then opens back out to full width
  const add = () => {
    if (added) return
    flyToCart(img.current, { n: qty, dim: false })
    onAdd(qty)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1500)
  }
  const stagger = (d: number) => ({ '--d': `${d}s` } as React.CSSProperties)

  return createPortal(
    <div ref={root} className={`detail${open ? ' open' : ''}${closing ? ' closing' : ''}`} role="dialog" aria-modal="true" aria-label={item.name}
      style={{ '--c1': item.bg[0], '--c2': item.bg[1] } as React.CSSProperties}>
      <div className="detail-bg" />
      <button ref={back} type="button" className="detail-back" aria-label="Back to flavours" onClick={close}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5-7 7 7 7" /></svg>
      </button>
      <div ref={card} className="detail-card" />
      <img ref={img} className="detail-img" src={item.img} alt={item.alt} draggable={false} />
      <div className="detail-fade" aria-hidden="true" />
      <div className="detail-info">
        <h2 className="detail-name" data-s="" style={stagger(0.55)}>{item.name}</h2>
        <p className="detail-about" data-s="" style={stagger(0.66)}>{item.about}</p>
      </div>
      <div className="detail-row" data-s="" style={stagger(0.76)}>
        <div className="detail-price"><small>₦</small>{(item.price * qty).toLocaleString('en-US')}</div>
        <div className="detail-qty" role="group" aria-label="Quantity">
          <button type="button" aria-label="One fewer" disabled={qty <= 1} onClick={() => setQty(q => Math.max(1, q - 1))}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" /></svg>
          </button>
          <output aria-live="polite">{qty}</output>
          <button type="button" aria-label="One more" disabled={qty >= 20} onClick={() => setQty(q => Math.min(20, q + 1))}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12" /></svg>
          </button>
        </div>
      </div>
      <button type="button" className={`detail-add${added ? ' added' : ''}`} data-s="" style={stagger(0.86)} onClick={add} aria-label={added ? 'Added to basket' : undefined}>
        <span className="ic" aria-hidden="true">
          <svg className="bag" viewBox="0 0 24 24"><path d="M5.5 8h13l-1 11.5a1.5 1.5 0 0 1-1.5 1.4H8a1.5 1.5 0 0 1-1.5-1.4z" /><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5" /></svg>
          <svg className="tick" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
        </span>
        <span className="lbl">Add to basket</span>
      </button>
    </div>,
    document.body,
  )
}
