'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { mountLineFollower } from '@/lib/games/line-follower'
import { mountRocketApogee } from '@/lib/games/rocket-apogee'
import { mountScenarioRunner } from '@/lib/games/scenario-runner'

type DesktopGame = 'scenario' | 'line' | 'rocket'

export default function Play() {
  const mobileCanvas = useRef<HTMLCanvasElement>(null)
  const desktopRoot = useRef<HTMLDivElement>(null)
  const [run, setRun] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  const [game, setGame] = useState<DesktopGame>('scenario')

  useEffect(() => {
    const pointer = window.matchMedia('(pointer: coarse)')
    const update = () => setIsMobile(pointer.matches)
    update()
    pointer.addEventListener('change', update)
    return () => pointer.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (isMobile || !desktopRoot.current) return
    if (game === 'scenario') return mountScenarioRunner(desktopRoot.current)
    return game === 'line' ? mountLineFollower(desktopRoot.current) : mountRocketApogee(desktopRoot.current)
  }, [game, run, isMobile])

  useEffect(() => {
    if (!isMobile || !mobileCanvas.current) return
    const canvas = mobileCanvas.current
    const context = canvas.getContext('2d')
    if (!context) return
    let x = 180; let direction = 0; let ticks = 0; let frame = 0
    const rocks: { x: number; y: number }[] = []
    const onPointer = (event: PointerEvent) => { const bounds = canvas.getBoundingClientRect(); x = (event.clientX - bounds.left) * 360 / bounds.width }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') { event.preventDefault(); direction = -1 }
      else if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') { event.preventDefault(); direction = 1 }
    }
    const onKeyUp = (event: KeyboardEvent) => { if (['arrowleft', 'arrowright', 'a', 'd'].includes(event.key.toLowerCase())) direction = 0 }
    const drawFragment = (fragment: { x: number; y: number }) => {
      context.save(); context.translate(fragment.x, fragment.y); context.rotate(Math.sin(fragment.y / 42) * 0.14)
      context.fillStyle = '#e6c272'; context.beginPath(); context.moveTo(-13, -12); context.lineTo(9, -15); context.lineTo(15, 5); context.lineTo(4, 14); context.lineTo(-12, 9); context.closePath(); context.fill()
      context.fillStyle = '#122a43'; context.fillRect(-7, -3, 3, 3); context.fillRect(4, -3, 3, 3); context.restore()
    }
    canvas.addEventListener('pointerdown', onPointer); canvas.addEventListener('pointermove', onPointer); window.addEventListener('keydown', onKeyDown); window.addEventListener('keyup', onKeyUp)
    let lastFrame = 0
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop); if (now - lastFrame < 16) return; lastFrame = now; ticks += 1; x = Math.max(15, Math.min(345, x + direction * 6))
      if (ticks % Math.max(12, 40 - Math.floor(ticks / 200)) === 0) rocks.push({ x: Math.random() * 340 + 10, y: -20 })
      context.fillStyle = '#122a43'; context.fillRect(0, 0, 360, 480); rocks.forEach(rock => { rock.y += 4 + ticks / 600; drawFragment(rock) })
      for (let i = rocks.length - 1; i >= 0; i -= 1) if (rocks[i].y >= 500) rocks.splice(i, 1)
      context.fillStyle = '#a9c5dc'; context.fillRect(x - 13, 448, 26, 19); context.fillStyle = '#f4efdf'; context.fillRect(x - 9, 435, 18, 16); context.fillStyle = '#a6312f'; context.fillRect(x - 6, 441, 3, 3); context.fillRect(x + 3, 441, 3, 3); context.strokeStyle = '#e6c272'; context.lineWidth = 2; context.beginPath(); context.moveTo(x, 435); context.lineTo(x, 429); context.stroke()
      context.fillStyle = '#f4efdf'; context.textAlign = 'center'; context.font = '12px monospace'; context.fillText(`SURVIVED ${Math.floor(ticks / 60)}s`, 180, 34)
      if (rocks.some(rock => Math.abs(rock.x - x) < 25 && rock.y > 425 && rock.y < 478)) { cancelAnimationFrame(frame); context.fillText('BAD ENDING', 180, 240) }
    }
    frame = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(frame); canvas.removeEventListener('pointerdown', onPointer); canvas.removeEventListener('pointermove', onPointer); window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp) }
  }, [run, isMobile])

  return <main className="play-page">
    <Link href="/" className="mono">← back to the notebook</Link>
    {isMobile ? <>
      <p className="mono">Dodge the scenario fragments. Move with ← → or A/D, or slide across the screen.</p>
      <canvas ref={mobileCanvas} width={360} height={480} style={{ width: 'min(92vw, 360px, 52dvh)', touchAction: 'none' }} />
      <button className="mono" onClick={() => setRun(value => value + 1)}>↻ Regress and retry</button>
    </> : <section className="desktop-games">
      <div className="desktop-games-heading"><span className="mono">DESKTOP LAB / TWO EXPERIMENTS</span><h1>Choose your experiment.</h1><p>Run the line follower or time the rocket’s parachute deployment. Keyboard and pointer controls are supported.</p></div>
      <div className="game-switcher" role="tablist" aria-label="Choose a desktop game">
        <button className={game === 'scenario' ? 'is-active' : ''} role="tab" aria-selected={game === 'scenario'} onClick={() => { setGame('scenario'); setRun(value => value + 1) }}><span>00</span><strong>Scenario Runner</strong><small>Collect fragments, dash through anomalies, clear three waves.</small></button>
        <button className={game === 'line' ? 'is-active' : ''} role="tab" aria-selected={game === 'line'} onClick={() => { setGame('line'); setRun(value => value + 1) }}><span>01</span><strong>Line Follower Dash</strong><small>Tune steering and complete one lap.</small></button>
        <button className={game === 'rocket' ? 'is-active' : ''} role="tab" aria-selected={game === 'rocket'} onClick={() => { setGame('rocket'); setRun(value => value + 1) }}><span>02</span><strong>Rocket Apogee</strong><small>Launch, then deploy at the highest point.</small></button>
      </div>
      <div ref={desktopRoot} className="desktop-game-stage" aria-live="polite" />
      <p className="desktop-game-hint mono">{game === 'scenario' ? 'WASD / arrows move · Space dashes · P pauses · R restarts.' : game === 'line' ? 'Use the sliders, then press RUN LAP.' : 'Press Space or click the canvas to launch and deploy.'}</p>
    </section>}
  </main>
}
