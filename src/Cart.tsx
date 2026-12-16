import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import shadow from './assets/shadow.webp'
import scoopie from './assets/scoopie.webp'
import cream from './assets/cream.webp'
import drips from './assets/drips.webp'
import { basket, freeOf, lineTotal, useBasket } from './basket'

const money = (n: number) => `₦${n.toLocaleString('en-US')}`

// The basket: a full-screen page that slides in from the right. The logo stays where it was in the top bar; the page, the nav and everything else are covered.
export default function Cart({ open, onClose }: { open: boolean; onClose: () => void }) {
  const items = useBasket()
  const [mounted, setMounted] = useState(open) // in the page at all (stays a moment after closing, so it can slide out)
  const [shown, setShown] = useState(false) // slid in
  const [out, setOut] = useState<string[]>([]) // rows folding away before they are removed
  const close = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (open) {
      setMounted(true)
      const raf = requestAnimationFrame(() => requestAnimationFrame(() => { setShown(true); close.current?.focus({ preventScroll: true }) }))
      return () => cancelAnimationFrame(raf)
    }
    setShown(false)
    const t = window.setTimeout(() => setMounted(false), 650)
    return () => window.clearTimeout(t)
  }, [open])

  // The page behind stays where it is while the basket is up
  useEffect(() => {
    if (!mounted) return
    const html = document.documentElement, prev = html.style.overflow
    html.style.overflow = 'hidden'
    return () => { html.style.overflow = prev }
  }, [mounted])

  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [open, onClose])

  const remove = (id: string) => {
    setOut(o => [...o, id])
    window.setTimeout(() => { basket.remove(id); setOut(o => o.filter(x => x !== id)) }, 380)
  }

  if (!mounted) return null
  const live = items.filter(i => !out.includes(i.id))
  const total = live.reduce((s, i) => s + lineTotal(i), 0)
  const pieces = live.reduce((s, i) => s + i.qty, 0)

  return createPortal(
    <div className={`cart-view${shown ? ' open' : ''}`} role="dialog" aria-modal="true" aria-label="Basket">
      <div className="cart-scrim" onClick={onClose} />
      <section className="cart-panel">
        <header className="cart-head">
          <div className="brand" role="img" aria-label="Scoopie Cream">
            {[shadow, scoopie, cream, drips].map(src => <img key={src} src={src} alt="" />)}
          </div>
          <button ref={close} type="button" className="cart-close" aria-label="Close basket" onClick={onClose}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" /></svg>
          </button>
        </header>

        <h2 className="section-title">Basket</h2>
        <p className="cart-sub" aria-live="polite">
          {items.length ? `${live.length} ${live.length === 1 ? 'product' : 'products'}, ${pieces} in all` : 'Nothing added yet'}
        </p>

        {items.length === 0 ? (
          <div className="cart-empty">
            <h3>Your basket is empty</h3>
            <p>Tap Add on any ice cream and it will fly in here.</p>
            <button type="button" className="cart-go" onClick={onClose}>Browse flavours</button>
          </div>
        ) : (
          <>
            <div className="cart-list">
              {items.map((it, n) => (
                <div key={it.id} className={`cart-item${out.includes(it.id) ? ' out' : ''}`} style={{ '--i': n, '--c1': it.bg[0], '--c2': it.bg[1] } as React.CSSProperties}>
                  <div className="cart-row">
                    <article className="cart-card">
                      <div className="cart-thumb"><img src={it.img} alt={it.alt} draggable={false} /></div>
                      <div className="cart-info">
                        <h3 className="cart-name">{it.name}</h3>
                        <span className="cart-unit">{money(it.price)} each{it.deal ? ' · buy 2, get 1 free' : ''}</span>
                        {it.deal && (
                          <span className={`cart-deal${freeOf(it) ? ' got' : ''}`}>
                            {freeOf(it) ? `${it.qty} scoops: ${it.qty - freeOf(it)} paid + ${freeOf(it)} free` : `Add ${3 - it.qty} more to get 1 free`}
                          </span>
                        )}
                        <div className="cart-line">
                          <div className="cart-qty" role="group" aria-label={`Quantity of ${it.name}`}>
                            <button type="button" aria-label="One fewer" disabled={it.qty <= 1} onClick={() => basket.setQty(it.id, it.qty - 1)}>
                              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" /></svg>
                            </button>
                            <output aria-live="polite">{it.qty}</output>
                            <button type="button" aria-label="One more" disabled={it.qty >= 99} onClick={() => basket.setQty(it.id, it.qty + 1)}>
                              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12" /></svg>
                            </button>
                          </div>
                          <span className="cart-total">{freeOf(it) > 0 && <s>{money(it.price * it.qty)}</s>}{money(lineTotal(it))}</span>
                        </div>
                      </div>
                      <button type="button" className="cart-remove" aria-label={`Remove ${it.name}`} onClick={() => remove(it.id)}>
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12M10.5 10.5v5.5M13.5 10.5v5.5" /></svg>
                      </button>
                    </article>
                  </div>
                </div>
              ))}
            </div>
            <footer className="cart-foot">
              <div className="cart-sum"><span>Total</span><strong>{money(total)}</strong></div>
              <button type="button" className="cart-go">Checkout</button>
            </footer>
          </>
        )}
      </section>
    </div>,
    document.body,
  )
}
