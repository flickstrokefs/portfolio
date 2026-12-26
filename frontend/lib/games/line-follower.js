export function mountLineFollower(root) {
  root.innerHTML = `<div style="width:min(100%,640px,calc((100dvh - 250px)*1.333));min-width:280px;margin:auto;font-family:var(--font-mono,monospace)">
  <canvas width="640" height="480" style="display:block;width:100%;background:#122a43;border:3px solid #171b20;border-radius:12px 12px 0 0"></canvas>
  <div style="background:#f4efdf;color:#171b20;border:3px solid #171b20;border-top:0;border-radius:0 0 12px 12px;padding:10px 14px">
  ${[['speed', 1, 8, 3], ['steer', 0, 100, 30], ['damping', 0, 100, 30]].map(([n, a, b, v]) =>
    `<label style="display:grid;grid-template-columns:80px 1fr 32px;gap:8px;align-items:center">${n}<input name="${n}" type="range" min="${a}" max="${b}" value="${v}" style="accent-color:#cf4a45;width:100%"><output>${v}</output></label>`).join('')}
  <button style="width:100%;margin-top:8px;padding:8px;background:#cf4a45;color:#fff;border:2px solid #171b20;border-radius:8px;font:inherit;font-weight:bold;cursor:pointer">▶ RUN LAP</button></div></div>`
  const g = root.querySelector('canvas').getContext('2d'), button = root.querySelector('button')
  const value = n => +root.querySelector(`[name=${n}]`).value
  root.oninput = e => { e.target.nextElementSibling.textContent = e.target.value }
  const N = 600
  const track = Array.from({ length: N }, (_, i) => {
    const a = i / N * Math.PI * 2, r = 150 + 45 * Math.sin(3 * a) + 20 * Math.cos(5 * a)
    return [320 + 1.3 * r * Math.cos(a), 240 + r * Math.sin(a)]
  })
  const nearest = (x, y) => track.reduce((best, p, i) => {
    const d = Math.hypot(x - p[0], y - p[1])
    return d < best.d ? { i, d } : best
  }, { i: 0, d: 1e9 })

  let bot, running = false, time = 0, progress = 0, message = 'Tune, then press Run', best = null, trail = []
  try { best = +localStorage.getItem('lf-best') || null } catch {}
  const reset = () => {
    const [x, y] = track[0], [nx, ny] = track[1]
    bot = { x, y, h: Math.atan2(ny - y, nx - x), e: 0, i: 0 }
    time = progress = 0
    trail = []
  }
  button.onclick = () => { reset(); running = true; message = '' ; button.blur() }

  function step() {
    const sx = bot.x + Math.cos(bot.h) * 18, sy = bot.y + Math.sin(bot.h) * 18
    const { i } = nearest(sx, sy), p = track[i], q = track[(i + 1) % N]
    const len = Math.hypot(q[0] - p[0], q[1] - p[1])
    const e = ((q[0] - p[0]) * (sy - p[1]) - (q[1] - p[1]) * (sx - p[0])) / len
    const turn = e * value('steer') * 0.0002 * value('speed') + (e - bot.e) * value('damping') * 0.001
    bot.e = e
    bot.h -= Math.max(-0.12, Math.min(0.12, turn))
    bot.x += Math.cos(bot.h) * value('speed')
    bot.y += Math.sin(bot.h) * value('speed')
    time += 1 / 60
    trail.push([bot.x, bot.y]); if (trail.length > 45) trail.shift()
    const here = nearest(bot.x, bot.y)
    let moved = here.i - bot.i
    if (moved < -N / 2) moved += N
    if (moved > N / 2) moved -= N
    progress += moved; bot.i = here.i
    if (here.d > 35) { running = false; message = 'Lost the line. Retune!' }
    else if (progress >= N) {
      running = false
      message = `Lap: ${time.toFixed(2)}s`
      if (!best || time < best) { best = time; try { localStorage.setItem('lf-best', time) } catch {} }
    }
  }
  function draw() {
    g.clearRect(0, 0, 640, 480)
    g.fillStyle = '#ffffff18'
    for (let x = 20; x < 640; x += 30) for (let y = 15; y < 480; y += 30) g.fillRect(x, y, 2, 2)
    g.lineJoin = 'round'
    g.beginPath(); track.forEach(p => g.lineTo(...p)); g.closePath()
    g.strokeStyle = '#f4efdf'; g.lineWidth = 10; g.shadowColor = '#7fb2e5'; g.shadowBlur = 16; g.stroke(); g.shadowBlur = 0
    g.beginPath(); trail.forEach(p => g.lineTo(...p)); g.strokeStyle = '#cf4a45'; g.lineWidth = 3; g.stroke()
    g.fillStyle = '#cf4a45'; g.fillRect(track[0][0] - 3, track[0][1] - 15, 6, 30)
    g.save(); g.translate(bot.x, bot.y); g.rotate(bot.h)
    g.fillStyle = '#171b20'; g.fillRect(-10, -14, 14, 28)
    g.fillStyle = '#e6c272'; g.fillRect(-12, -9, 24, 18)
    g.fillStyle = '#cf4a45'; g.fillRect(14, -5, 5, 10); g.restore()
    g.fillStyle = '#f4efdf'; g.font = '16px monospace'
    g.fillText(`time ${time.toFixed(2)}  best ${best ? best.toFixed(2) : '-'}`, 12, 24)
    g.fillText(message, 12, 466)
  }
  let id, last = performance.now(), acc = 0
  const loop = now => {
    acc += Math.min(100, now - last); last = now
    for (; acc >= 1000 / 60; acc -= 1000 / 60) if (running) step()
    draw(); id = requestAnimationFrame(loop)
  }
  reset(); id = requestAnimationFrame(loop)
  return () => { cancelAnimationFrame(id); root.oninput = null; root.innerHTML = '' }
}
