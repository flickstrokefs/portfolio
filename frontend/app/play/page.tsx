'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

export default function Play() {
  const ref = useRef<HTMLCanvasElement>(null)
  const [run, setRun] = useState(0)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const pointer = window.matchMedia('(pointer: coarse)')
    const update = () => setIsMobile(pointer.matches)
    update()
    pointer.addEventListener('change', update)
    return () => pointer.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!isMobile || !ref.current) return

    const canvas = ref.current
    const context = canvas.getContext('2d')
    if (!context) return

    let x = 180
    let ticks = 0
    let frame = 0
    const rocks: { x: number; y: number }[] = []
    const onPointer = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect()
      x = (event.clientX - bounds.left) * 360 / bounds.width
    }

    canvas.addEventListener('pointerdown', onPointer)
    canvas.addEventListener('pointermove', onPointer)

    let lastFrame = 0
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      if (now - lastFrame < 16) return
      lastFrame = now
      ticks += 1

      x = Math.max(15, Math.min(345, x))
      if (ticks % Math.max(12, 40 - Math.floor(ticks / 200)) === 0) {
        rocks.push({ x: Math.random() * 340 + 10, y: -20 })
      }

      context.fillStyle = '#122a43'
      context.fillRect(0, 0, 360, 480)
      context.font = '26px monospace'
      context.textAlign = 'center'
      context.fillStyle = '#efa39e'
      rocks.forEach((rock) => {
        rock.y += 4 + ticks / 600
        context.fillText('ゴ', rock.x, rock.y)
      })
      for (let i = rocks.length - 1; i >= 0; i -= 1) {
        if (rocks[i].y < 500) continue
        rocks.splice(i, 1)
      }

      context.fillStyle = '#e6c272'
      context.fillRect(x - 14, 440, 28, 28)
      context.fillStyle = '#f4efdf'
      context.fillText(`SURVIVED ${Math.floor(ticks / 60)}s`, 180, 34)
      if (rocks.some((rock) => Math.abs(rock.x - x) < 24 && rock.y > 440 && rock.y < 480)) {
        cancelAnimationFrame(frame)
        context.fillText('「BAD ENDING」', 180, 240)
      }
    }

    frame = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(frame)
      canvas.removeEventListener('pointerdown', onPointer)
      canvas.removeEventListener('pointermove', onPointer)
    }
  }, [run, isMobile])

  return <main className="play-page">
    <Link href="/" className="mono">← back to the notebook</Link>
    {isMobile ? <>
      <p className="mono">Dodge the menace. Phone: drag.</p>
      <canvas ref={ref} width={360} height={480} style={{ width: 'min(92vw, 360px, 52dvh)', touchAction: 'none' }} />
      <button className="mono" onClick={() => setRun((value) => value + 1)}>↻ Regress and retry</button>
    </> : <section className="play-coming-soon">
      <span className="mono">DESKTOP SCENARIO / IN DEVELOPMENT</span>
      <h1>A Stand of its own is coming.</h1>
      <p>The desktop challenge is still in development.</p>
      <strong className="mono">TO BE CONTINUED →</strong>
    </section>}
  </main>
}
