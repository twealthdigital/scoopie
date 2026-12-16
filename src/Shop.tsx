import { useLayoutEffect, useRef, useState } from 'react'
import Detail from './Detail'
import { flyToCart } from './flyToCart'
import { qtyOf, useBasket } from './basket'
import cone from './assets/saved-home-images/cone.webp'
import oreo from './assets/saved-home-images/oreo.webp'
import strawberry from './assets/saved-home-images/strawberry.webp'
import vanilla from './assets/saved-home-images/vanilla.webp'
import berryCup from './assets/banner/berry-cup.webp'
import splashCup from './assets/banner/splash.webp'
import pistaCup from './assets/banner/pistachio-cup.webp'
import blueSplash from './assets/banner/blue-splash.webp'

type Cat = 'all' | 'chocolate' | 'milk' | 'cream' | 'multicolor' | 'vanilla'
const cats: { id: Cat; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'chocolate', label: 'Chocolate' },
  { id: 'milk', label: 'Milk' },
  { id: 'cream', label: 'Cream' },
  { id: 'multicolor', label: 'Multicolor' }, // for the colourful ones that don't fit the others: berry pinks, pistachio green, blue
  { id: 'vanilla', label: 'Vanilla' },
]

// Names, prices and categories here are placeholders made from the pictures: change them as you like. A flavour can sit in more than one category.
const products = [
  { id: 'choco-swirl', name: 'Choco Swirl', price: 2800, cats: ['chocolate'], bg: ['#ffe3ec', '#ffc2d4'], img: cone, alt: 'Chocolate swirl ice cream cone', about: 'Silky chocolate ice cream swirled high in a crisp waffle cone and dipped in glossy chocolate.' },
  { id: 'choco-berry', name: 'Choco Berry', price: 2200, cats: ['chocolate'], bg: ['#ffe0e8', '#ffc2d4'], img: strawberry, alt: 'Chocolate cupcake with strawberry on top', about: 'Rich chocolate ice cream with a swirl of cream and a juicy strawberry on top.' },
  { id: 'oreo-crumble', name: 'Oreo Crumble', price: 2400, cats: ['milk', 'cream'], bg: ['#f1e6df', '#dcc9bf'], img: oreo, alt: 'Cookies and cream cupcake with a cookie on top', about: 'Creamy vanilla ice cream swirled with cookie crumbs and finished with a whole cookie on top.' },
  { id: 'cookie-splash', name: 'Cookie Splash', price: 3800, cats: ['milk', 'chocolate'], bg: ['#ead6dc', '#c79aa8'], img: splashCup, alt: 'Scoopie cup of cookies and cream with chocolate splash', about: 'Cookies and cream ice cream with a rich chocolate splash and plenty of cookie crumbs.' },
  { id: 'berry-blast', name: 'Berry Blast', price: 3200, cats: ['cream', 'multicolor'], bg: ['#ffe9d6', '#ffc9a6'], img: berryCup, alt: 'Scoopie cup of vanilla ice cream with berry sauce and cookie pieces', about: 'Smooth vanilla ice cream swirled with berry sauce and topped with chunks of chocolate cookie.' },
  { id: 'vanilla-swirl', name: 'Vanilla Swirl', price: 2000, cats: ['vanilla', 'cream'], bg: ['#fff3d1', '#ffe0a0'], img: vanilla, alt: 'Vanilla cupcake with a swirl of cream and sprinkles', about: 'Soft vanilla ice cream piled high with a swirl of cream and a shower of sprinkles.' },
  { id: 'blue-splash', name: 'Blue Splash', price: 3000, cats: ['vanilla', 'multicolor'], bg: ['#e4eeff', '#a9c6ff'], img: blueSplash, alt: 'Scoopie tub of vanilla ice cream with blue swirl and pistachios', about: 'Vanilla ice cream with a bright blue swirl, finished with a sprinkle of pistachio crunch.' },
  { id: 'pista-crush', name: 'Pista Crush', price: 3500, cats: ['multicolor'], bg: ['#eaf7d8', '#c9e8a4'], img: pistaCup, alt: 'Scoopie cup of pistachio ice cream with berry sauce', about: 'Creamy pistachio ice cream ribboned with sweet berry sauce and finished with crunchy pistachio pieces.' },
]
const inCat = (c: Cat) => products.filter(p => c === 'all' || p.cats.includes(c))
const EASE = 'cubic-bezier(.22, 1, .36, 1)'

export default function Shop({ onDetail }: { onDetail?: (open: boolean) => void }) {
  const [cat, setCat] = useState<Cat>('all') // the chip that is lit
  const [shown, setShown] = useState<Cat>('all') // the category whose cards are on screen
  const [leaving, setLeaving] = useState<string[]>([]) // cards fading out before the swap
  const items = useBasket()
  const wrap = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const before = useRef(new Map<string, DOMRect>()) // where each card was before the change
  const timer = useRef(0)
  const first = useRef(true)
  const [detail, setDetail] = useState<{ from: DOMRect; p: (typeof products)[number] } | null>(null) // the basket view, when a card is open
  const opener = useRef<HTMLImageElement | null>(null)

  const snapshot = () => {
    before.current.clear()
    grid.current?.querySelectorAll<HTMLElement>('[data-id]').forEach(el => before.current.set(el.dataset.id!, el.getBoundingClientRect()))
  }

  // Picking a category: the cards that are not in it fade out, then the rest glide to their new places while new ones pop in
  const pick = (next: Cat) => {
    if (next === cat) return
    setCat(next)
    window.clearTimeout(timer.current)
    const keep = new Set(inCat(next).map(p => p.id))
    const out = inCat(shown).filter(p => !keep.has(p.id)).map(p => p.id)
    if (wrap.current) wrap.current.style.height = `${wrap.current.offsetHeight}px` // hold the height, then ease to the new one
    setLeaving(out)
    timer.current = window.setTimeout(() => {
      snapshot(); setLeaving([]); setShown(next)
      window.setTimeout(() => { if (wrap.current) wrap.current.style.height = '' }, 900) // never leave the height pinned
    }, out.length ? 230 : 0)
  }

  useLayoutEffect(() => {
    if (first.current) { first.current = false; return }
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const els = grid.current?.querySelectorAll<HTMLElement>('[data-id]') ?? []
    let n = 0
    els.forEach(el => {
      const old = before.current.get(el.dataset.id!)
      const now = el.getBoundingClientRect()
      if (old) {
        const dx = old.left - now.left, dy = old.top - now.top
        if (dx || dy) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: still ? 1 : 520, easing: EASE })
      } else {
        el.animate([{ opacity: 0, transform: 'translateY(18px) scale(.88)' }, { opacity: 1, transform: 'none' }], { duration: still ? 1 : 460, delay: still ? 0 : 140 + n++ * 55, easing: EASE, fill: 'backwards' })
      }
    })
    if (wrap.current && grid.current) wrap.current.style.height = `${grid.current.offsetHeight}px`
  }, [shown])

  // Tapping a card opens the basket view, the same one the flavours use: its picture flies up from the card
  const open = (p: (typeof products)[number], card: HTMLElement) => {
    const el = card.querySelector<HTMLImageElement>('.card-pic img')
    if (!el || detail) return
    opener.current = el
    setDetail({ from: el.getBoundingClientRect(), p })
    onDetail?.(true)
  }
  const closed = () => {
    setDetail(null)
    onDetail?.(false)
    opener.current?.parentElement?.focus({ preventScroll: true })
  }

  const add = (p: (typeof products)[number], from: HTMLElement) => flyToCart(from.closest('.card')?.querySelector('.card-pic img'), { item: p })

  return (
    <section className="shop" aria-label="Shop">
      <h2 className="section-title" data-section="shop">Shop</h2>
      <div className="chips" role="tablist" aria-label="Categories">
        {cats.map(c => (
          <button key={c.id} type="button" role="tab" aria-selected={cat === c.id} className={`chip${cat === c.id ? ' on' : ''}`} onClick={() => pick(c.id)}>{c.label}</button>
        ))}
      </div>

      <div className="shop-wrap" ref={wrap} onTransitionEnd={e => { if (e.target === wrap.current && e.propertyName === 'height') wrap.current!.style.height = '' }}>
        <div className="shop-grid" ref={grid}>
          {inCat(shown).map(p => (
            <article key={p.id} data-id={p.id} className={`card${leaving.includes(p.id) ? ' out' : ''}`} style={{ '--c1': p.bg[0], '--c2': p.bg[1] } as React.CSSProperties}
              onClick={e => { if (!(e.target as HTMLElement).closest('.card-add')) open(p, e.currentTarget) }}>
              <span className="card-bg" aria-hidden="true"><i /></span>
              <button type="button" className="card-pic" aria-label={`Open ${p.name}`}><img src={p.img} alt={p.alt} loading="lazy" draggable={false} /></button>
              <h3 className="card-name">{p.name}</h3>
              <div className="card-foot">
                <span className="card-price"><small>₦</small>{p.price.toLocaleString('en-US')}</span>
                <button type="button" className="card-add" aria-label={`Add ${p.name} for ₦${p.price}`} onClick={e => add(p, e.currentTarget)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                  {qtyOf(items, p.name) > 0 && <span key={qtyOf(items, p.name)} className="card-count" aria-label={`${qtyOf(items, p.name)} added`}>{qtyOf(items, p.name)}</span>}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {detail && (
        <Detail item={detail.p} from={detail.from} getSource={() => opener.current?.getBoundingClientRect() ?? null}
          onClosed={closed} />
      )}
    </section>
  )
}
