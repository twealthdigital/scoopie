import { useEffect, useLayoutEffect, useRef, useState } from 'react'

type Tab = 'home' | 'flavours' | 'shop' | 'offers' | 'profile'

const icons: Record<Tab | 'more', JSX.Element> = {
  home: <path d="M4 11.2 12 4l8 7.2V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.2H9v5.2H5.5A1.5 1.5 0 0 1 4 19z" />,
  flavours: <><path d="M7.5 11.5a4.5 4.5 0 0 1 9 0z" /><path d="m8 11.5 4 9.5 4-9.5" /><path d="M10 14.2l2.2 4.6M13.4 13.4l-1 2.3" /></>,
  shop: <><path d="M5.5 8h13l-1 11.5a1.5 1.5 0 0 1-1.5 1.4H8a1.5 1.5 0 0 1-1.5-1.4z" /><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5" /></>,
  offers: <><path d="M3.5 4.5v6.6l9.4 9.4a1.6 1.6 0 0 0 2.3 0l5.3-5.3a1.6 1.6 0 0 0 0-2.3L11.1 3.5H4.5a1 1 0 0 0-1 1z" /><circle cx="8" cy="8" r="1.3" /></>,
  profile: <><circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20c.8-3.6 3.7-5.6 7.5-5.6s6.7 2 7.5 5.6" /></>,
  more: <><circle cx="6" cy="12" r="1.3" /><circle cx="12" cy="12" r="1.3" /><circle cx="18" cy="12" r="1.3" /></>,
}

const tabs: { id: Tab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'flavours', label: 'Flavours' },
  { id: 'shop', label: 'Shop' },
  { id: 'offers', label: 'Offers' },
  { id: 'profile', label: 'Profile' },
]

// Sizes in px. Every width and position is worked out here, so the bar, the columns and the wine pill all move in step.
const PAD = 6 // space around the row inside the glass
const ITEM = 46 // a tab showing only its icon
const ICON = 22
const GAP = 6 // between the icon and its name
const SIDE = 14 // space left and right of the icon + name inside the wine pill
const EDGE = 12 // distance from the screen edge when the bar docks to a side
const PANEL_COLS = 3, CELL_W = 76, CELL_H = 64, CELL_GAP = 6, PANEL_PAD = 10, PANEL_RISE = 10 // the pop-up panel and how far it floats above the bar
const PANEL_W = PANEL_COLS * CELL_W + (PANEL_COLS - 1) * CELL_GAP + PANEL_PAD * 2
const PANEL_H = 2 * CELL_H + CELL_GAP + PANEL_PAD * 2
const BAR_H = 60
const guess: Record<Tab, number> = { home: 38, flavours: 54, shop: 36, offers: 44, profile: 40 } // name widths until measured

export default function NavBar({ away = false }: { away?: boolean }) {
  const [tab, setTab] = useState<Tab>('home')
  const [compact, setCompact] = useState(false)
  const [side, setSide] = useState<'left' | 'right'>('right') // the side the small bar docks to, away from the price and Add button
  const [open, setOpen] = useState(false) // the More panel
  const [lw, setLw] = useState<Record<Tab, number>>(guess)
  const dock = useRef<HTMLDivElement>(null)
  const awayRef = useRef(away)
  awayRef.current = away
  const lock = useRef(0) // while a tap-driven scroll is under way, scrolling must not change the active tab
  const tabRef = useRef<Tab>('home')
  const cand = useRef<{ tab: Tab; since: number }>({ tab: 'home', since: 0 })
  const recheck = useRef<() => void>(() => {})
  const labels = useRef<Partial<Record<Tab, HTMLSpanElement | null>>>({})

  // Measure each name so the wine pill fits it exactly, again once the font has loaded
  useLayoutEffect(() => {
    const measure = () => {
      const next = { ...guess }
      tabs.forEach(t => { const el = labels.current[t.id]; if (el) next[t.id] = Math.ceil(el.scrollWidth) })
      setLw(prev => (tabs.every(t => prev[t.id] === next[t.id]) ? prev : next))
    }
    measure()
    document.fonts?.ready.then(measure)
  }, [])

  // When the price and Add button scroll into the nav's band, the nav shrinks to Home + More and moves to the free side
  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      const buy = document.querySelector('.orbit .buy')
      const stage = document.querySelector('.orbit .stage')
      if (!buy || !stage || !dock.current || awayRef.current) return // hidden: keep the shape it had
      const b = buy.getBoundingClientRect()
      const s = stage.getBoundingClientRect()
      const d = dock.current.getBoundingClientRect()
      const overlaps = b.bottom > d.top - 14 && b.top < d.bottom + 14
      setCompact(overlaps)
      if (overlaps) setSide(b.left - s.left + b.width / 2 < s.width / 2 ? 'right' : 'left')

      // Scrolling moves the active tab down the page: Home, then Flavours, then Shop, then Offers. Each one only takes over once its heading is well up
      // the screen (under the top bar), so Flavours stays lit all the way down to the Shop heading. Other tabs stay as chosen.
      if (performance.now() > lock.current) {
        const bar = document.querySelector('.home .topbar')
        const edge = bar ? bar.getBoundingClientRect().bottom : 0
        const top = (name: string) => document.querySelector(`.home [data-section="${name}"]`)?.getBoundingClientRect().top
        const reach = (name: Tab) => { const t = top(name); return t !== undefined && t < edge + (tabRef.current === name ? 230 : 150) }
        const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 80
        const offersTop = top('offers')
        const want: Tab = reach('offers') || (atEnd && offersTop !== undefined && offersTop < window.innerHeight) ? 'offers' : reach('shop') ? 'shop' : reach('flavours') ? 'flavours' : 'home'
        // Only switch once the same answer has held for a moment, so a flick past the line doesn't make the bar flip back and forth
        const now = performance.now()
        if (want !== cand.current.tab) { cand.current = { tab: want, since: now }; window.setTimeout(queue, 140) }
        else if (now - cand.current.since >= 120) setTab(t => (t === 'home' || t === 'flavours' || t === 'shop' || t === 'offers' ? want : t))
      }
    }
    const queue = () => { if (!raf) raf = requestAnimationFrame(check) }
    const onEnd = () => { lock.current = 0; queue() } // a tap-driven scroll has landed: let scrolling decide the tab again
    recheck.current = queue
    check()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('scrollend', onEnd)
    window.addEventListener('resize', queue)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', queue); window.removeEventListener('scrollend', onEnd); window.removeEventListener('resize', queue) }
  }, [])

  // The panel only exists beside the small bar: close it when the bar grows back, on Escape, or on a tap outside
  useEffect(() => { if (!compact || away) setOpen(false) }, [compact, away])
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    const out = (e: PointerEvent) => { if (dock.current && !dock.current.contains(e.target as Node)) setOpen(false) }
    window.addEventListener('keydown', key)
    document.addEventListener('pointerdown', out)
    return () => { window.removeEventListener('keydown', key); document.removeEventListener('pointerdown', out) }
  }, [open])

  tabRef.current = tab

  const press = (id: Tab) => {
    setTab(id)
    setOpen(false)
    if (id !== 'home' && id !== 'flavours' && id !== 'shop' && id !== 'offers') return
    // Home goes back to the top; Flavours, Shop and Offers bring their section up under the top bar (Offers is last, so it scrolls all the way down)
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const head = document.querySelector(`.home [data-section="${id}"]`)
    const bar = document.querySelector('.home .topbar')
    const top = id === 'home' || !head ? 0 : Math.max(0, window.scrollY + head.getBoundingClientRect().top - (bar ? bar.getBoundingClientRect().bottom : 0) - 14)
    lock.current = performance.now() + 1500
    window.scrollTo({ top, behavior: still ? 'auto' : 'smooth' })
    window.setTimeout(() => recheck.current(), 1600)
  }

  const wide = (id: Tab) => ICON + GAP + lw[id] + SIDE * 2 // width of a tab that shows its name
  const col = (id: Tab) => (tab === id ? wide(id) : ITEM)
  const cols = compact ? [...tabs.map(t => (tab === t.id ? wide(t.id) : 0)), ITEM] : [...tabs.map(t => col(t.id)), 0]
  const total = cols.reduce((a, b) => a + b, 0) + PAD * 2
  const idx = tabs.findIndex(t => t.id === tab)
  const pillLeft = PAD + cols.slice(0, idx).reduce((a, b) => a + b, 0)
  const left = !compact ? `calc(50% - ${total / 2}px)` : side === 'right' ? `calc(100% - ${EDGE + total}px)` : `${EDGE}px`

  // The Home part of the bar is the panel's starting shape: it grows up and out into the panel while the dots circle stays behind as the close button
  const sheetStyle: React.CSSProperties = open
    ? { left: side === 'right' ? total - PANEL_W : 0, top: -(PANEL_H + PANEL_RISE), width: PANEL_W, height: PANEL_H }
    : { left: 0, top: 0, width: PAD * 2 + wide(tab), height: BAR_H }
  const grid = [[0, 1, 2], [3, 4]]

  return (
    <div className={`dock${away ? ' away' : ''}`} ref={dock} aria-hidden={away}>
      <nav className={`nav${compact ? ' compact' : ''}${open ? ' open' : ''}`} aria-label="Main"
        style={{ width: total, left, gridTemplateColumns: cols.map(c => `${c}px`).join(' ') }}>
        <span className="nav-glass" aria-hidden="true" />
        <span className="nav-pill" aria-hidden="true" style={{ left: pillLeft, width: wide(tab) }} />
        <span className="more-glass" aria-hidden="true" style={{ left: total - BAR_H }} />
        <div className={`sheet${open ? ' show' : ''}`} style={sheetStyle} aria-label="All sections" aria-hidden={!open}>
          <div className="sheet-grid" style={{ width: PANEL_W - PANEL_PAD * 2, height: PANEL_H - PANEL_PAD * 2 }}>
            {grid.flat().map((i, n) => {
              const t = tabs[i]
              return (
                <button key={t.id} type="button" className={`sheet-item${tab === t.id ? ' active' : ''}`} tabIndex={open ? 0 : -1}
                  aria-current={tab === t.id ? 'page' : undefined} style={{ transitionDelay: open ? `${0.2 + n * 0.05}s` : '0s' }}
                  onClick={() => press(t.id)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">{icons[t.id]}</svg>
                  <span>{t.label}</span>
                </button>
              )
            })}
          </div>
        </div>
        {tabs.map(t => (
          <button key={t.id} type="button" className={`nav-item tab-${t.id}${tab === t.id ? ' active' : ''}`}
            aria-label={t.label} aria-current={tab === t.id ? 'page' : undefined}
            tabIndex={compact && tab !== t.id ? -1 : 0}
            onClick={() => press(t.id)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">{icons[t.id]}</svg>
            <span className="nav-label" ref={el => { labels.current[t.id] = el }}>{t.label}</span>
          </button>
        ))}
        {/* Only shows when the nav is small. It opens the panel, and turns into the close button. */}
        <button type="button" className="nav-item more" aria-label={open ? 'Close' : 'More'} aria-expanded={open} tabIndex={compact ? 0 : -1}
          onClick={() => setOpen(o => !o)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <g className="dots"><circle cx="6" cy="12" r="1.3" /><circle cx="12" cy="12" r="1.3" /><circle cx="18" cy="12" r="1.3" /></g>
            <path className="cross" d="M7 7l10 10M17 7 7 17" />
          </svg>
        </button>
      </nav>
    </div>
  )
}
