'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

export default function Play() {
  const ref = useRef<HTMLCanvasElement>(null)
  const [run, setRun] = useState(0)
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')!
    let x = 180, t = 0, id = 0, dir = 0, rocks: { x: number; y: number }[] = []
    const key = (e: KeyboardEvent) => {
      const d = ['ArrowLeft', 'a'].includes(e.key) ? -1 : ['ArrowRight', 'd'].includes(e.key) ? 1 : 0
      if (!d) return
      e.preventDefault(); dir = e.type === 'keydown' ? d : 0
    }
    const point = (e: PointerEvent) => { const r = c.getBoundingClientRect(); x = (e.clientX - r.left) * 360 / r.width }
    addEventListener('keydown', key); addEventListener('keyup', key)
    c.addEventListener('pointerdown', point); c.addEventListener('pointermove', point)
    let last = 0
    const loop = (now: number) => {
      id = requestAnimationFrame(loop)
      if (now - last < 16) return
      last = now; t++
      x = Math.max(15, Math.min(345, x + dir * 6))
      if (t % Math.max(12, 40 - Math.floor(t / 200)) === 0) rocks.push({ x: Math.random() * 340 + 10, y: -20 })
      g.fillStyle = '#122a43'; g.fillRect(0, 0, 360, 480)
      g.font = '26px monospace'; g.textAlign = 'center'; g.fillStyle = '#efa39e'
      rocks.forEach(r => { r.y += 4 + t / 600; g.fillText('ゴ', r.x, r.y) })
      rocks = rocks.filter(r => r.y < 500)
      g.fillStyle = '#e6c272'; g.fillRect(x - 14, 440, 28, 28)
      g.fillStyle = '#f4efdf'; g.fillText(`SURVIVED ${Math.floor(t / 60)}s`, 180, 34)
      if (rocks.some(r => Math.abs(r.x - x) < 24 && r.y > 440 && r.y < 480)) {
        cancelAnimationFrame(id); g.fillText('「BAD ENDING」', 180, 240)
      }
    }
    id = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(id); removeEventListener('keydown', key); removeEventListener('keyup', key); c.removeEventListener('pointerdown', point); c.removeEventListener('pointermove', point) }
  }, [run])
  return <main style={{ minHeight: '100dvh', display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 12, padding: 16 }}>
    <Link href="/" className="mono">← back to the notebook</Link>
    <p className="mono">Dodge the menace. PC: ← → or A/D. Phone: drag.</p>
    <canvas ref={ref} width={360} height={480} style={{ width: 'min(92vw, 360px, 52dvh)', touchAction: 'none' }} />
    <button className="mono" onClick={() => setRun(run + 1)}>↻ Regress and retry</button>
  </main>
}
