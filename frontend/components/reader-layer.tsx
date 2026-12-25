'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

const messages: Record<string, string> = {
  '/': 'A new reader has entered the scenario.',
  '/about': 'Exclusive Skill [Character List] activated.',
  '/projects': 'The constellation “Midnight Debugger” sponsors 500 coins.',
  '/field-notes': 'Main Scenario #2: Survive the semester. Difficulty: A.',
  '/contact': 'Several constellations want you to send a message.',
  '/play': 'Hidden Scenario unlocked.',
}

export default function ReaderLayer() {
  const path = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let typed = ''
    const onKeyDown = (event: KeyboardEvent) => {
      if (typeof event.key !== 'string' || event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return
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

  return <aside className="reader-layer" aria-live="polite" aria-atomic="true">
    {open && <button className="scenario-msg" onClick={() => setOpen(false)}>[{messages[path] ?? 'The story continues.'}]</button>}
    <span className="tbc">← TO BE CONTINUED</span>
  </aside>
}
