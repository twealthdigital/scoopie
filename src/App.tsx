import { useCallback, useState } from 'react'
import Intro from './Intro'
import Onboarding from './Onboarding'

export default function App() {
  const [intro, setIntro] = useState(true)
  const done = useCallback(() => setIntro(false), [])
  // Onboarding sits underneath, so the photo is already loaded when the intro fades
  return (
    <>
      <Onboarding playing={!intro} />
      {intro && <Intro onDone={done} />}
    </>
  )
}
