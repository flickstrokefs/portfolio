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
    let direction = 0
    let ticks = 0
    let frame = 0
    const rocks: { x: number; y: number }[] = []
    const onPointer = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect()
      x = (event.clientX - bounds.left) * 360 / bounds.width
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') {
        event.preventDefault()
        direction = -1
      } else if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') {
        event.preventDefault()
        direction = 1
      }
    }
    const onKeyUp = (event: KeyboardEvent) => {
      if (['arrowleft', 'arrowright', 'a', 'd'].includes(event.key.toLowerCase())) direction = 0
    }

    const drawFragment = (fragment: { x: number; y: number }) => {
      context.save()
      context.translate(fragment.x, fragment.y)
      context.rotate(Math.sin(fragment.y / 42) * 0.14)
      context.fillStyle = '#e6c272'
      context.beginPath()
      context.moveTo(-13, -12)
      context.lineTo(9, -15)
      context.lineTo(15, 5)
      context.lineTo(4, 14)
      context.lineTo(-12, 9)
      context.closePath()
      context.fill()
      context.fillStyle = '#122a43'
      context.fillRect(-7, -3, 3, 3)
      context.fillRect(4, -3, 3, 3)
      context.restore()
    }

    canvas.addEventListener('pointerdown', onPointer)
    canvas.addEventListener('pointermove', onPointer)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    let lastFrame = 0
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      if (now - lastFrame < 16) return
      lastFrame = now
      ticks += 1

      x += direction * 6
      x = Math.max(15, Math.min(345, x))
      if (ticks % Math.max(12, 40 - Math.floor(ticks / 200)) === 0) {
        rocks.push({ x: Math.random() * 340 + 10, y: -20 })
      }

      context.fillStyle = '#122a43'
      context.fillRect(0, 0, 360, 480)
      rocks.forEach((rock) => {
        rock.y += 4 + ticks / 600
        drawFragment(rock)
      })
      for (let i = rocks.length - 1; i >= 0; i -= 1) {
        if (rocks[i].y < 500) continue
        rocks.splice(i, 1)
      }

      context.fillStyle = '#a9c5dc'
      context.fillRect(x - 13, 448, 26, 19)
      context.fillStyle = '#f4efdf'
      context.fillRect(x - 9, 435, 18, 16)
      context.fillStyle = '#a6312f'
      context.fillRect(x - 6, 441, 3, 3)
      context.fillRect(x + 3, 441, 3, 3)
      context.strokeStyle = '#e6c272'
      context.lineWidth = 2
      context.beginPath()
      context.moveTo(x, 435)
      context.lineTo(x, 429)
      context.stroke()
      context.fillStyle = '#f4efdf'
      context.textAlign = 'center'
      context.font = '12px monospace'
      context.fillText(`SURVIVED ${Math.floor(ticks / 60)}s`, 180, 34)
      if (rocks.some((rock) => Math.abs(rock.x - x) < 25 && rock.y > 425 && rock.y < 478)) {
        cancelAnimationFrame(frame)
        context.fillText('「BAD ENDING」', 180, 240)
      }
    }

    frame = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(frame)
      canvas.removeEventListener('pointerdown', onPointer)
      canvas.removeEventListener('pointermove', onPointer)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [run, isMobile])

  return <main className="play-page">
    <Link href="/" className="mono">← back to the notebook</Link>
    {isMobile ? <>
      <p className="mono">Dodge the scenario fragments. Move with ← → or A/D, or slide across the screen.</p>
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
