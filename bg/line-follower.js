export function mountLineFollower(root) {
  const btn = 'padding:8px;border:2px solid #171b20;border-radius:8px;font:inherit;font-weight:bold;cursor:pointer;'
  root.innerHTML = `<div style="width:min(100%,640px,calc((100dvh - 270px)*1.333));min-width:280px;margin:auto;font-family:var(--font-mono,monospace)">
  <canvas width="640" height="480" style="display:block;width:100%;border:3px solid #171b20;border-radius:12px 12px 0 0"></canvas>
  <div style="background:#f4efdf;color:#171b20;border:3px solid #171b20;border-top:0;border-radius:0 0 12px 12px;padding:10px 14px">
  ${[['speed', 1, 7, 3], ['steer', 0, 100, 30], ['damping', 0, 100, 30]].map(([n, a, b, v]) =>
    `<label style="display:grid;grid-template-columns:80px 1fr 32px;gap:8px">${n}<input name="${n}" type="range" min="${a}" max="${b}" value="${v}" style="accent-color:#cf4a45;width:100%"><output>${v}</output></label>`).join('')}
  <div style="display:flex;gap:8px;margin-top:8px"><button data-t style="${btn}background:#e6c272">Scenario 1</button><button data-r style="${btn}background:#cf4a45;color:#fff;flex:1">▶ RUN (Space)</button></div></div></div>`
  const scoreForm = document.createElement('form')
  scoreForm.hidden = true
  scoreForm.className = 'game-score-form'
  scoreForm.innerHTML = '<strong>Log your score</strong><span class="game-score-result"></span><input name="player" maxlength="24" autocomplete="nickname" placeholder="Your name" required><button type="submit">ADD TO HIGH SCORES</button>'
  root.firstElementChild.append(scoreForm)
  const scoreResult = scoreForm.querySelector('.game-score-result')
  const $ = s => root.querySelector(s), g = $('canvas').getContext('2d'), runBtn = $('[data-r]'), trackBtn = $('[data-t]')
  const value = n => +$(`[name=${n}]`).value
  root.oninput = e => { if (e.target.matches('input[type="range"]')) e.target.nextElementSibling.textContent = e.target.value }
  const N = 600, shapes = [[160, 22, 2, 0, 1], [150, 45, 3, 20, 5], [148, 34, 4, 14, 7]]
  let level = 0, track, gold, silver, bot, running, time, progress, message, best, ghost, path, errors, sparks = [], shake = 0, audio

  const beep = (f, d = .1, to = f) => {
    if (!audio) return
    const o = audio.createOscillator(), a = audio.createGain(), n = audio.currentTime
    o.type = 'square'; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(to, n + d)
    a.gain.setValueAtTime(.05, n); a.gain.exponentialRampToValueAtTime(.001, n + d)
    o.connect(a).connect(audio.destination); o.start(); o.stop(n + d)
  }
  const reset = () => {
    scoreForm.hidden = true; delete scoreForm.dataset.shown
    const [x, y] = track[0], [nx, ny] = track[1]
    bot = { x, y, h: Math.atan2(ny - y, nx - x), e: 0, i: 0 }
    time = progress = 0; path = []; errors = []; running = false
  }
  const load = () => {
    const [R, A, k, B, m] = shapes[level]
    track = Array.from({ length: N }, (_, i) => {
      const a = i / N * Math.PI * 2, r = R + A * Math.sin(k * a) + B * Math.cos(m * a)
      return [320 + 1.3 * r * Math.cos(a), 240 + r * Math.sin(a)]
    })
    const length = track.reduce((s, p, i) => s + Math.hypot(p[0] - track[(i + 1) % N][0], p[1] - track[(i + 1) % N][1]), 0)
    gold = length / 330; silver = length / 240
    best = null; ghost = []
    try { best = +localStorage.getItem('lf2-best-' + level) || null } catch {}
    trackBtn.textContent = `Scenario ${level + 1} ⟳`
    message = 'Tune your robot, then press RUN'
    reset()
  }
  const start = () => {
    if (!audio) try { audio = new AudioContext() } catch {}
    reset(); running = true; message = ''; beep(440, .25, 880)
  }
  runBtn.onclick = () => { start(); runBtn.blur() }
  trackBtn.onclick = () => { level = (level + 1) % shapes.length; load(); trackBtn.blur() }
  const key = e => { if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) start() } }
  addEventListener('keydown', key)

  const nearest = (x, y) => track.reduce((b, p, i) => { const d = Math.hypot(x - p[0], y - p[1]); return d < b.d ? { i, d } : b }, { i: 0, d: 1e9 })
  function step() {
    const speed = value('speed'), sx = bot.x + Math.cos(bot.h) * 18, sy = bot.y + Math.sin(bot.h) * 18
    const { i } = nearest(sx, sy), p = track[i], q = track[(i + 1) % N]
    const e = ((q[0] - p[0]) * (sy - p[1]) - (q[1] - p[1]) * (sx - p[0])) / Math.hypot(q[0] - p[0], q[1] - p[1])
    const turn = e * value('steer') * .0002 * speed + (e - bot.e) * value('damping') * .001
    bot.e = e; bot.h -= Math.max(-.12, Math.min(.12, turn))
    bot.x += Math.cos(bot.h) * speed; bot.y += Math.sin(bot.h) * speed
    time += 1 / 60; path.push([bot.x, bot.y]); errors.push(e); if (errors.length > 150) errors.shift()
    const here = nearest(bot.x, bot.y)
    let moved = here.i - bot.i
    if (moved < -N / 2) moved += N
    if (moved > N / 2) moved -= N
    progress += moved; bot.i = here.i
    if (here.d > 35) {
      running = false; shake = 18; message = `BAD ENDING at ${Math.max(0, Math.round(progress / N * 100))}%. Regress and retune.`
      for (let n = 0; n < 30; n++) sparks.push({ x: bot.x, y: bot.y, vx: Math.random() * 8 - 4, vy: Math.random() * 8 - 4, a: 1 })
      beep(160, .6, 30)
    } else if (progress >= N) {
      running = false
      const medal = time <= gold ? 'GOLD ゴゴゴ' : time <= silver ? 'SILVER' : 'CLEARED'
      message = `${medal}: ${time.toFixed(2)}s`
      if (!best || time < best) { best = time; ghost = path; message += ' · new best'; try { localStorage.setItem('lf2-best-' + level, time) } catch {} }
      beep(660, .5, 1320)
    }
  }
  scoreForm.onsubmit = e => { e.preventDefault(); const name = new FormData(scoreForm).get('player')?.toString().trim(); if (!name) return; root.dispatchEvent(new CustomEvent('portfolio:game-score', { detail: { game: 'line-follower', name, score: Math.round((best || time) * 100), time, scenario: level + 1 } })); scoreResult.textContent = 'Score submitted'; scoreForm.querySelector('input').disabled = true; scoreForm.querySelector('button').disabled = true }
  const line = (pts, color, width, glow = 0) => {
    g.beginPath(); pts.forEach(p => g.lineTo(p[0], p[1]))
    g.strokeStyle = color; g.lineWidth = width; g.shadowColor = color; g.shadowBlur = glow; g.stroke(); g.shadowBlur = 0
  }
  const car = (x, y, h, color, alpha = 1) => {
    g.save(); g.globalAlpha = alpha; g.translate(x, y); g.rotate(h)
    g.fillStyle = '#171b20'; g.fillRect(-10, -14, 14, 28)
    g.fillStyle = color; g.fillRect(-12, -9, 26, 18)
    g.fillStyle = '#7fffd4'; g.fillRect(16, -7, 4, 4); g.fillRect(16, 3, 4, 4); g.restore()
  }
  function draw() {
    if (!running && time > 0 && !scoreForm.dataset.shown) { scoreForm.hidden = false; scoreForm.dataset.shown = 'true'; scoreResult.textContent = message }
    g.save(); g.fillStyle = '#0b1726'; g.fillRect(0, 0, 640, 480)
    shake *= .9; g.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake)
    g.fillStyle = '#7fb2e522'
    for (let x = 0; x < 640; x += 32) g.fillRect(x, 0, 1, 480)
    for (let y = 0; y < 480; y += 32) g.fillRect(0, y, 640, 1)
    g.lineJoin = 'round'
    line([...track, track[0]], '#1d3a5c', 70)
    line([...track, track[0]], '#f4efdf', 6, 14)
    g.fillStyle = '#cf4a45'; g.fillRect(track[0][0] - 3, track[0][1] - 35, 6, 70)
    line(path.slice(-60), '#cf4a45', 4, 10)
    const gi = Math.round(time * 60)
    if (ghost !== path && ghost[gi]) car(ghost[gi][0], ghost[gi][1], Math.atan2(ghost[gi][1] - (ghost[gi - 1]?.[1] ?? 0), ghost[gi][0] - (ghost[gi - 1]?.[0] ?? 0)), '#d9b8ff', .4)
    car(bot.x, bot.y, bot.h, '#e6c272')
    sparks = sparks.filter(s => (s.a -= .025) > 0)
    sparks.forEach(s => { s.x += s.vx; s.y += s.vy; g.fillStyle = `rgba(255,190,80,${s.a})`; g.fillRect(s.x, s.y, 4, 4) })
    g.restore()
    g.font = 'bold 16px monospace'; g.textAlign = 'left'; g.fillStyle = '#f4efdf'
    g.fillText(`time ${time.toFixed(2)}s   best ${best ? best.toFixed(2) + 's' : '-'}`, 12, 24)
    g.fillStyle = '#e6c272'; g.fillText(`gold ≤ ${gold.toFixed(2)}s`, 12, 46)
    g.fillStyle = '#000a'; g.fillRect(478, 10, 152, 54)
    line(errors.map((e, i) => [479 + i, 37 - Math.max(-25, Math.min(25, e * 1.5))]), '#7fffd4', 1.5)
    g.font = '10px monospace'; g.fillStyle = '#7fffd4'; g.fillText('sensor error', 482, 76)
    g.font = 'bold 16px monospace'; g.textAlign = 'center'; g.fillStyle = '#cfe6ff'; g.fillText(message, 320, 466, 620)
  }
  let id, last = performance.now(), acc = 0
  const loop = now => {
    acc += Math.min(100, now - last); last = now
    for (; acc >= 1000 / 60; acc -= 1000 / 60) if (running) step()
    draw(); id = requestAnimationFrame(loop)
  }
  load(); id = requestAnimationFrame(loop)
  return () => { cancelAnimationFrame(id); removeEventListener('keydown', key); audio?.close(); root.oninput = null; root.innerHTML = '' }
}
