import { useCallback, useState } from 'react'
import Intro from './Intro'
import Onboarding from './Onboarding'
import Home from './Home'

export default function App() {
  const [intro, setIntro] = useState(true)
  const [home, setHome] = useState(false)
  const done = useCallback(() => setIntro(false), [])
  const start = useCallback(() => setHome(true), [])

  if (home) return <Home />
  // Onboarding sits underneath, so the photo is already loaded when the intro fades
  return (
    <>
      <Onboarding playing={!intro} onStart={start} />
      {intro && <Intro onDone={done} />}
    </>
  )
}
