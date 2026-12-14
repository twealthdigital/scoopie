import { useEffect } from 'react'
import logo from './assets/logo.svg?raw'

export default function Intro({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3400)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <div className="intro" onClick={onDone}>
      <div className="intro-logo" dangerouslySetInnerHTML={{ __html: logo }} />
    </div>
  )
}
