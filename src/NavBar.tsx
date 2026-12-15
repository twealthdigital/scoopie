import { useEffect, useRef, useState } from 'react'

type Tab = 'home' | 'flavours' | 'shop' | 'categories' | 'profile'

const icons: Record<Tab | 'more', JSX.Element> = {
  home: <path d="M4 11.2 12 4l8 7.2V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.2H9v5.2H5.5A1.5 1.5 0 0 1 4 19z" />,
  flavours: <><path d="M7.5 11.5a4.5 4.5 0 0 1 9 0z" /><path d="m8 11.5 4 9.5 4-9.5" /><path d="M10 14.2l2.2 4.6M13.4 13.4l-1 2.3" /></>,
  shop: <><path d="M5.5 8h13l-1 11.5a1.5 1.5 0 0 1-1.5 1.4H8a1.5 1.5 0 0 1-1.5-1.4z" /><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5" /></>,
  categories: <><rect x="4" y="4" width="6.5" height="6.5" rx="2" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="2" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="2" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2" /></>,
  profile: <><circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20c.8-3.6 3.7-5.6 7.5-5.6s6.7 2 7.5 5.6" /></>,
  more: <><circle cx="6" cy="12" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="18" cy="12" r="1.2" /></>,
}

const tabs: { id: Tab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'flavours', label: 'Flavours' },
  { id: 'shop', label: 'Shop' },
  { id: 'categories', label: 'Categories' },
  { id: 'profile', label: 'Profile' },
]

export default function NavBar() {
  const [tab, setTab] = useState<Tab>('home')
  const [compact, setCompact] = useState(false)
  const [side, setSide] = useState<'left' | 'right'>('right') // which side the small nav docks to, away from the price and Add button
  const dock = useRef<HTMLDivElement>(null)

  // When the price and Add button scroll into the nav's band, the nav shrinks to Home + More and moves to the free side
  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      const buy = document.querySelector('.orbit .buy')
      const stage = document.querySelector('.orbit .stage')
      if (!buy || !stage || !dock.current) return
      const b = buy.getBoundingClientRect()
      const s = stage.getBoundingClientRect()
      const d = dock.current.getBoundingClientRect()
      const overlaps = b.bottom > d.top - 14 && b.top < d.bottom + 14
      setCompact(overlaps)
      if (overlaps) setSide(b.left - s.left + b.width / 2 < s.width / 2 ? 'right' : 'left')
    }
    const queue = () => { if (!raf) raf = requestAnimationFrame(check) }
    check()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue) }
  }, [])

  const press = (id: Tab) => {
    if (id === 'home' && tab === 'home') window.scrollTo({ top: 0, behavior: 'smooth' })
    setTab(id)
  }

  return (
    <div className="dock" ref={dock}>
      <nav className={`nav${compact ? ' compact' : ''} ${side}`} aria-label="Main">
        <span className="nav-glass" aria-hidden="true" />
        {tabs.map(t => (
          <button key={t.id} type="button" className={`nav-item ${t.id}${tab === t.id ? ' active' : ''}`}
            aria-label={t.label} aria-current={tab === t.id ? 'page' : undefined}
            tabIndex={compact && t.id !== 'home' ? -1 : 0}
            onClick={() => press(t.id)}>
            <span className="nav-glow" aria-hidden="true" />
            <svg viewBox="0 0 24 24" aria-hidden="true">{icons[t.id]}</svg>
            <span className="nav-dot" aria-hidden="true" />
          </button>
        ))}
        {/* Only shows when the nav is small. It does nothing yet. */}
        <button type="button" className="nav-item more" aria-label="More" tabIndex={compact ? 0 : -1}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{icons.more}</svg>
        </button>
      </nav>
    </div>
  )
}
