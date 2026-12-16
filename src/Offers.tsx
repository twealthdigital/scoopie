import { useRef, useState } from 'react'
import { flyToCart } from './flyToCart'
import { qtyOf, useBasket } from './basket'
import rainbow from './assets/banner/rainbow-cone.webp'
import chocoCone from './assets/banner/choco-drizzle-cone.webp'
import splashCup from './assets/banner/splash.webp'

// Offer wording and prices are placeholders: change them as you like.
// h = height of the big picture and r = how far it pushes out past the right edge (in design units, 390 = phone width).
const offers = [
  { id: 'friday', tag: 'Every Friday', title: 'More Scoops More Smiles', line: 'Buy 2 scoops, get 1 free', name: 'Buy 2 Get 1 Free Scoops', price: 4800, was: 7200, bg: ['#ffe3ec', '#ffc2d4'], img: rainbow, h: 390, r: -50, alt: 'Three scoops of ice cream with sprinkles, chocolate and a cherry on a waffle cone' },
  { id: 'duo', tag: 'Choco lovers', title: 'Choco Drizzle Duo', line: 'Two chocolate cones, one price', name: 'Choco Drizzle Duo', price: 5000, was: 5600, bg: ['#ffe9d6', '#f2c49a'], img: chocoCone, h: 390, r: -50, alt: 'Scoopie cone with chocolate drizzle and chocolate chunks' },
  { id: 'cups', tag: 'Best value', title: 'Double Cup Deal', line: 'Pick any 2 cups', name: 'Double Cup Deal', price: 6000, was: 7600, bg: ['#ead6dc', '#c79aa8'], img: splashCup, h: 270, r: -46, alt: 'Scoopie cup of cookies and cream with a chocolate splash' },
]

const money = (n: number) => n.toLocaleString('en-US')

export default function Offers() {
  const items = useBasket()
  const track = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(0)

  const step = () => {
    const el = track.current, a = el?.children[0] as HTMLElement | undefined, b = el?.children[1] as HTMLElement | undefined
    return a && b ? b.offsetLeft - a.offsetLeft : 1
  }
  const onScroll = () => { if (track.current) setOn(Math.max(0, Math.min(offers.length - 1, Math.round(track.current.scrollLeft / step())))) }
  const show = (i: number) => track.current?.scrollTo({ left: i * step(), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })

  const grab = (o: (typeof offers)[number], card: HTMLElement) =>
    flyToCart(card.closest('.offer')?.querySelector('.offer-pic img'), { item: { name: o.name, price: o.price, bg: o.bg, img: o.img, alt: o.alt } })

  return (
    <section className="offers" aria-label="Offers">
      <h2 className="section-title" data-section="offers">Offers</h2>
      <div className="offers-stage">
        <div className="offer-track" ref={track} onScroll={onScroll}>
          {offers.map(o => {
            const n = qtyOf(items, o.name)
            return (
              <article key={o.id} className="offer" style={{ '--c1': o.bg[0], '--c2': o.bg[1], '--h': o.h, '--r': o.r } as React.CSSProperties}>
                <div className="offer-bg">
                  <img className="offer-glow" src={o.img} alt="" aria-hidden="true" />
                  <div className="offer-glass">
                    <span className="offer-tag">{o.tag}</span>
                    <h3>{o.title}</h3>
                    <p>{o.line}</p>
                    <div className="offer-row">
                      <span className="offer-price"><small>₦</small>{money(o.price)}<s>₦{money(o.was)}</s></span>
                      <button type="button" className="offer-btn" aria-label={`Add ${o.name} for ₦${o.price}`} onClick={e => grab(o, e.currentTarget)}>
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Grab
                        {n > 0 && <span key={n} className="offer-count" aria-label={`${n} added`}>{n}</span>}
                      </button>
                    </div>
                  </div>
                </div>
                <div className="offer-pic"><img src={o.img} alt={o.alt} draggable={false} /></div>
              </article>
            )
          })}
        </div>
        <nav className="offer-dots" aria-label="Offers">
          {offers.map((o, i) => <button key={o.id} type="button" aria-label={`Show ${o.title}`} aria-current={i === on} onClick={() => show(i)} />)}
        </nav>
      </div>
    </section>
  )
}
