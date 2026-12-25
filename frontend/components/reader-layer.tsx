'use client'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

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
  const [open, setOpen] = useState(true)
  useEffect(() => { setOpen(true); const t = setTimeout(() => setOpen(false), 4500); return () => clearTimeout(t) }, [path])
  return <>
    {open && <button className="scenario-msg" onClick={() => setOpen(false)}>[{messages[path] ?? 'The story continues.'}]</button>}
    <div className="tbc">⬅ TO BE CONTINUED</div>
  </>
}
