import { useRef, useState } from 'react'
import { flyToCart } from './flyToCart'
import { qtyOf, useBasket } from './basket'
import rainbow from './assets/banner/rainbow-cone.webp'
import chocoCone from './assets/banner/choco-drizzle-cone.webp'
import splashCup from './assets/banner/splash.webp'

// Offer wording and prices are placeholders: change them as you like.
// For the Friday deal, unit is the price of one scoop: Grab adds 3 scoops and the basket charges for 2 (price = 2 x unit).
// h = height of the big picture and r = how far it pushes out past the right edge (in design units, 390 = phone width).
type Offer = { id: string; tag: string; title: string[]; line: string; pill: string; name: string; deal?: 'b2g1'; unit: number; price: number; was: number; bg: string[]; img: string; h: number; r: number; alt: string }
const offers: Offer[] = [
  { id: 'friday', tag: 'Every Friday', title: ['More Scoops', 'More Smiles'], line: 'Buy 2 scoops, get 1 free', pill: 'You get 3, you pay for 2', name: 'Rainbow Sprinkle Scoops', deal: 'b2g1', unit: 2400, price: 4800, was: 7200, bg: ['#ffe3ec', '#ffc2d4'], img: rainbow, h: 390, r: -50, alt: 'Three scoops of ice cream with sprinkles, chocolate and a cherry on a waffle cone' },
  { id: 'duo', tag: 'Choco lovers', title: ['Choco Drizzle', 'Duo'], line: 'Two chocolate cones, one price', pill: 'Save ₦600', name: 'Choco Drizzle Duo', unit: 5000, price: 5000, was: 5600, bg: ['#ffe9d6', '#f2c49a'], img: chocoCone, h: 390, r: -50, alt: 'Scoopie cone with chocolate drizzle and chocolate chunks' },
  { id: 'cups', tag: 'Best value', title: ['Double Cup', 'Deal'], line: 'Pick any 2 cups', pill: 'Save ₦1,600', name: 'Double Cup Deal', unit: 6000, price: 6000, was: 7600, bg: ['#ead6dc', '#c79aa8'], img: splashCup, h: 270, r: -46, alt: 'Scoopie cup of cookies and cream with a chocolate splash' },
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

  // Grab flies the picture to the basket. The Friday deal sends three scoops, one after another, and the basket takes the free one off the price.
  const grab = (o: Offer, card: HTMLElement) => {
    const pic = card.closest('.offer')?.querySelector('.offer-pic img')
    const item = { name: o.name, price: o.unit, bg: o.bg, img: o.img, alt: o.alt, deal: o.deal }
    if (!o.deal) { flyToCart(pic, { item }); return }
    for (let k = 0; k < 3; k++) window.setTimeout(() => flyToCart(pic, { item, dim: k === 0 }), k * 230)
  }

  return (
    <section className="offers" aria-label="Offers">
      <h2 className="section-title" data-section="offers">Offers</h2>
      <div className="offers-stage">
        <div className="offer-track" ref={track} onScroll={onScroll}>
          {offers.map(o => {
            const n = o.deal ? Math.ceil(qtyOf(items, o.name) / 3) : qtyOf(items, o.name) // how many times it was grabbed
            return (
              <article key={o.id} className="offer" style={{ '--c1': o.bg[0], '--c2': o.bg[1], '--h': o.h, '--r': o.r } as React.CSSProperties}>
                <div className="offer-bg">
                  <img className="offer-glow" src={o.img} alt="" aria-hidden="true" />
                  <div className="offer-head">
                    <span className="offer-tag">{o.tag}</span>
                    <h3>{o.title.map(l => <span key={l}>{l}</span>)}</h3>
                  </div>
                  <div className="offer-glass">
                    <p>{o.line}</p>
                    <span className="offer-pill">{o.pill}</span>
                    <div className="offer-row">
                      <span className="offer-price"><b><small>₦</small>{money(o.price)}</b><s>₦{money(o.was)}</s></span>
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
          {offers.map((o, i) => <button key={o.id} type="button" aria-label={`Show ${o.title.join(' ')}`} aria-current={i === on} onClick={() => show(i)} />)}
        </nav>
      </div>
    </section>
  )
}
