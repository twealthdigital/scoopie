import { useCallback, useState } from 'react'
import Intro from './Intro'
import Onboarding from './Onboarding'
import Home from './Home'

export default function App() {
  const [intro, setIntro] = useState(true)
  const [home, setHome] = useState(false)
  const [settled, setSettled] = useState(false) // true once the home page has swiped in
  const done = useCallback(() => setIntro(false), [])
  const start = useCallback(() => setHome(true), [])

  // Onboarding sits underneath the intro, and stays put while the home page swipes over it
  return (
    <>
      {!settled && (
        <>
          <Onboarding playing={!intro} onStart={start} />
          {intro && <Intro onDone={done} />}
        </>
      )}
      {home && (
        <div className={settled ? '' : 'swipe-in'} onAnimationEnd={e => { if (e.target === e.currentTarget) setSettled(true) }}>
          <Home />
        </div>
      )}
    </>
  )
}
