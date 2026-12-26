export function mountRocketApogee(root) {
  root.innerHTML = '<canvas width="360" height="480" style="display:block;margin:auto;width:min(100%,360px,calc((100dvh - 140px)*0.75));min-width:240px;background:#122a43;border:3px solid #171b20;border-radius:12px;touch-action:none;cursor:pointer"></canvas>'
  const c = root.firstChild, g = c.getContext('2d')
  const stars = Array.from({ length: 60 }, () => [Math.random() * 360, Math.random() * 380])
  let smoke = []
  let state = 'ready', t, alt, v, burn, apogee, score, message, best = 0
  try { best = +localStorage.getItem('apogee-best') || 0 } catch {}
  const reset = () => { state = 'ready'; smoke = []; t = alt = v = score = 0; apogee = null; message = 'Space / click to launch' }
  function act() {
    if (state === 'ready') { state = 'flying'; burn = 1.5 + Math.random() * 1.5; message = 'Deploy at the highest point' }
    else if (state === 'flying' && t > burn) {
      state = 'chute'
      if (v < -90) { state = 'done'; message = 'Too fast, chute ripped! Space to retry'; return }
      const off = Math.abs(v / 30) // seconds from apogee
      score = Math.max(0, Math.round(100 - off * 100))
      message = `${off.toFixed(2)}s from apogee: ${score} pts`
      if (score > best) { best = score; try { localStorage.setItem('apogee-best', best) } catch {} }
    } else if (state === 'done') reset()
  }
  const key = e => { if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) act() } }
  addEventListener('keydown', key)
  c.onpointerdown = act

  function step(dt) {
    if (state === 'flying') {
      t += dt; v += (t < burn ? 60 : -30) * dt; alt += v * dt
      if (v < 0 && apogee === null) apogee = alt
    } else if (state === 'chute') { v = -60; alt += v * dt }
    if ((state === 'flying' || state === 'chute') && alt <= 0) {
      if (state === 'flying') message = 'Crashed! Space to retry'
      else message += ' · Space to retry'
      state = 'done'; alt = 0
    }
  }
  function draw() {
    const sky = g.createLinearGradient(0, 0, 0, 450)
    sky.addColorStop(0, '#0b1726'); sky.addColorStop(1, '#4a7aa8')
    g.fillStyle = sky; g.fillRect(0, 0, 360, 480)
    g.fillStyle = '#f4efdfaa'; stars.forEach(([x, sy]) => g.fillRect(x, sy, 2, 2))
    g.fillStyle = '#4c6b3c'; g.fillRect(0, 450, 360, 30)
    const y = 450 - alt * 0.48
    if (state === 'flying' && t < burn) smoke.push({ x: 180 + Math.random() * 8 - 4, y: y + 12, a: 1 })
    smoke = smoke.filter(p => (p.a -= 0.02) > 0)
    smoke.forEach(p => { g.fillStyle = `rgba(244,239,223,${p.a * 0.4})`; g.beginPath(); g.arc(p.x, p.y, 10 - p.a * 6, 0, 7); g.fill() })
    g.fillStyle = '#cf4a45'; g.fillRect(167, y - 10, 26, 10)
    g.fillStyle = '#f4efdf'; g.fillRect(173, y - 34, 14, 34)
    g.fillStyle = '#122a43'; g.fillRect(177, y - 26, 6, 6)
    g.fillStyle = '#cf4a45'; g.beginPath(); g.moveTo(173, y - 34); g.lineTo(180, y - 48); g.lineTo(187, y - 34); g.fill()
    if (state === 'flying' && t < burn) { g.fillStyle = '#e6c272'; g.fillRect(176, y, 8, 10 + Math.random() * 10) }
    if (state === 'chute') { g.beginPath(); g.arc(180, y - 70, 26, Math.PI, 0); g.fill() }
    g.fillStyle = '#f4efdf'; g.font = '14px monospace'
    g.fillText(`alt ${Math.round(alt)} m   best ${best} pts`, 12, 22)
    g.textAlign = 'center'; g.fillText(message, 180, 470, 340); g.textAlign = 'left'
  }
  let id, last = performance.now()
  const loop = now => { step(Math.min(0.05, (now - last) / 1000)); last = now; draw(); id = requestAnimationFrame(loop) }
  reset(); id = requestAnimationFrame(loop)
  return () => { cancelAnimationFrame(id); removeEventListener('keydown', key); root.innerHTML = '' }
}
