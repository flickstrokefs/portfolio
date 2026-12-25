'use client'

import { useEffect, useState } from 'react'

export default function ReaderLayer() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let typed = ''
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return
      typed = `${typed}${event.key.toLowerCase()}`.slice(-3)
      if (typed === 'orv') {
        setOpen(true)
        typed = ''
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => setOpen(false), 4500)
    return () => window.clearTimeout(timer)
  }, [open])

  return <>
    {open && <button className="scenario-msg" onClick={() => setOpen(false)}>A new reader has entered the scenario.</button>}
    <div className="tbc">⬅ TO BE CONTINUED</div>
  </>
}
