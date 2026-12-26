export function mountRocketApogee(root) {
  const W = 480, H = 640
  root.innerHTML = `<canvas width="${W}" height="${H}" style="display:block;margin:auto;width:min(100%,480px,calc((100dvh - 130px)*.75));min-width:260px;border:3px solid #171b20;border-radius:14px;touch-action:none;cursor:pointer"></canvas>`
  const c = root.firstChild, g = c.getContext('2d')
  const scoreForm = document.createElement('form')
  scoreForm.hidden = true
  scoreForm.className = 'game-score-form'
  scoreForm.innerHTML = '<strong>Log your score</strong><span class="game-score-result"></span><input name="player" maxlength="24" autocomplete="nickname" placeholder="Your name" required><button type="submit">ADD TO HIGH SCORES</button>'
  root.append(scoreForm)
  const scoreResult = scoreForm.querySelector('.game-score-result')
  let best = 0, audio, mode, x, alt, v, fuel, power, time, coins, hull, freeze, charges, apogee, score, shake, msg, msgT, items, bits, next, target, pad, wind, notes
  try { best = +localStorage.getItem('apogee2-best') || 0 } catch {}
  const held = {}, rand = (a, b) => a + Math.random() * (b - a), clamp = (n, a, b) => Math.max(a, Math.min(b, n))
  const stars = Array.from({ length: 110 }, () => [rand(0, W), rand(0, H), rand(.05, .3)])

  const beep = (f, d = .1, type = 'square', to = f) => {
    if (!audio) return
    const o = audio.createOscillator(), a = audio.createGain(), n = audio.currentTime
    o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(to, n + d)
    a.gain.setValueAtTime(.06, n); a.gain.exponentialRampToValueAtTime(.001, n + d)
    o.connect(a).connect(audio.destination); o.start(); o.stop(n + d)
  }
  const say = s => { msg = s; msgT = 2.6 }
  const burst = (px, py, color, n = 14) => { for (let i = 0; i < n; i++) bits.push({ x: px, y: py, vx: rand(-160, 160), vy: rand(-160, 160), a: 1, color }) }
  const reset = () => {
    scoreForm.hidden = true; scoreForm.dataset.shown = ''
    mode = 'title'; x = target = W / 2; alt = v = time = coins = score = shake = msgT = apogee = 0
    hull = 3; charges = 2; freeze = 0; items = []; bits = []; next = 150; pad = rand(80, W - 80); wind = rand(-35, 35); notes = []
  }
  const finish = (text, landing = 0) => {
    mode = 'end'
    score = Math.round(apogee / 10) + coins * 50 + notes.reduce((s, n) => s + n[1], 0) + landing
    notes.push([text, landing])
    scoreResult.textContent = `${score} points`; scoreForm.hidden = false; scoreForm.dataset.shown = 'true'
    if (score > best) { best = score; try { localStorage.setItem('apogee2-best', best) } catch {} }
  }
  scoreForm.onsubmit = e => { e.preventDefault(); const name = new FormData(scoreForm).get('player')?.toString().trim(); if (!name) return; root.dispatchEvent(new CustomEvent('portfolio:game-score', { detail: { game: 'rocket-apogee', name, score, apogee, coins, landing: notes[notes.length - 1]?.[0] } })); scoreResult.textContent = 'Score submitted'; scoreForm.querySelector('input').disabled = true; scoreForm.querySelector('button').disabled = true }
  function act() {
    if (!audio) try { audio = new AudioContext() } catch {}
    if (mode === 'title') { mode = 'power'; time = 0; beep(440) }
    else if (mode === 'power') {
      power = 1 - Math.abs(Math.sin(time * 3.2) ); fuel = 4 + power * 3; mode = 'boost'; shake = 14
      say(power > .85 ? '[Perfect ignition. A constellation is impressed.]' : '[Main Scenario: Touch the sky.]')
      beep(80, 1.2, 'sawtooth', 320)
    } else if (mode === 'coast') {
      const off = Math.abs(v) / 190
      const points = Math.max(0, Math.round(1000 - off * 700))
      apogee = Math.max(apogee, alt); notes.push([`Apogee timing ${off.toFixed(2)}s`, points])
      mode = 'chute'; say(off < .15 ? 'PERFECT APOGEE!  「ゴゴゴ」' : 'Chute out. Steer to the pad.'); beep(600, .3, 'triangle', 200)
    } else if (mode === 'end' && time > .6) reset()
  }
  const stopTime = () => { if (charges && !freeze && (mode === 'boost' || mode === 'coast')) { charges--; freeze = 2.5; say('「TIME, STOP!」'); beep(900, .6, 'sine', 90) } }
  const key = e => {
    const k = e.code
    if (!['Space', 'ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD', 'ShiftLeft', 'ShiftRight'].includes(k)) return
    e.preventDefault(); const down = e.type === 'keydown'; held[k] = down
    if (down && !e.repeat) { if (k === 'Space') act(); if (k.startsWith('Shift')) stopTime() }
  }
  const at = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height] }
  c.onpointerdown = e => { const [px, py] = at(e); if (px > W - 110 && py < 90) return stopTime(); target = px; act() }
  c.onpointermove = e => { if (e.buttons) target = at(e)[0] }
  addEventListener('keydown', key); addEventListener('keyup', key)

  function step(dt) {
    time += mode === 'end' || mode === 'power' || mode === 'title' ? dt : 0
    msgT -= dt; shake *= .9; freeze = Math.max(0, freeze - dt)
    bits = bits.filter(p => (p.a -= dt * 1.5) > 0); bits.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt })
    if (!['boost', 'coast', 'chute'].includes(mode)) return
    const dir = (held.ArrowRight || held.KeyD ? 1 : 0) - (held.ArrowLeft || held.KeyA ? 1 : 0)
    target = clamp(dir ? x + dir * 45 : target, 20, W - 20)
    x += clamp(target - x, -330 * dt, 330 * dt)
    const slow = freeze ? .25 : 1, d = dt * slow
    if (mode === 'boost') {
      v += 170 * d; fuel -= d
      bits.push({ x: x + rand(-5, 5), y: 462, vx: rand(-30, 30), vy: rand(150, 300), a: .7, color: Math.random() < .5 ? '#ffb347' : '#e6c272' })
      if (fuel <= 0) { mode = 'coast'; say('Burnout! Deploy at the very top.') }
    } else if (mode === 'coast') {
      v -= 190 * d
      if (v < -260) { apogee = Math.max(apogee, alt); finish('Never deployed. BAD ENDING'); shake = 20; beep(150, .8, 'sawtooth', 30) }
    } else {
      v = -Math.max(110, Math.min(apogee / 6, alt)); x = clamp(x + wind * dt, 20, W - 20)
    }
    alt += v * d; apogee = Math.max(apogee, alt)
    if (mode !== 'chute' && alt > next) {
      next = alt + rand(70, 130)
      items.push({ x: rand(30, W - 30), alt: alt + 520, bad: Math.random() < Math.min(.65, .3 + alt / 9000), sway: rand(-50, 50) })
    }
    items = items.filter(o => {
      o.x += o.sway * d; if (o.x < 20 || o.x > W - 20) o.sway *= -1
      const oy = 440 - (o.alt - alt)
      if (mode !== 'chute' && Math.hypot(o.x - x, oy - 430) < 28) {
        if (o.bad) { hull--; v *= .65; shake = 16; burst(o.x, oy, '#cf4a45'); beep(120, .25, 'sawtooth', 40); if (!hull) finish('Hull destroyed. BAD ENDING') }
        else { coins++; burst(o.x, oy, '#e6c272', 8); beep(880, .12, 'square', 1500) }
        return false
      }
      return oy < H + 40
    })
    if (mode === 'chute' && alt <= 0) {
      alt = 0; const miss = Math.abs(x - pad), points = Math.max(0, Math.round(1000 - miss * 10))
      finish(miss < 40 ? 'Bullseye landing' : 'Touchdown', points); burst(x, 450, '#f4efdf', 30); beep(520, .4, 'triangle', 1040)
    }
  }
  const text = (s, px, py, size = 16, color = '#f4efdf', align = 'center') => { g.fillStyle = color; g.font = `bold ${size}px monospace`; g.textAlign = align; g.fillText(s, px, py, W - 30) }
  const box = (px, py, w, h, color) => { g.fillStyle = color; g.fillRect(px, py, w, h) }
  function draw() {
    const space = clamp(alt / 3000, 0, 1), mix = (a, b) => Math.round(a + (b - a) * space)
    g.save(); g.translate(rand(-shake, shake) / 2, rand(-shake, shake) / 2)
    const sky = g.createLinearGradient(0, 0, 0, H)
    sky.addColorStop(0, `rgb(${mix(40, 3)},${mix(80, 5)},${mix(130, 18)})`); sky.addColorStop(1, `rgb(${mix(240, 25)},${mix(160, 30)},${mix(130, 70)})`)
    box(-20, -20, W + 40, H + 40, sky)
    stars.forEach(([sx, sy, p]) => box(sx, (sy + alt * p) % H, 2, mode === 'boost' && !freeze ? 2 + v * p / 12 : 2, `rgba(255,255,255,${.25 + space * .75})`))
    const ground = 450 + alt
    if (ground < H + 80) {
      g.fillStyle = '#26384a'; for (let i = 0; i < 12; i++) g.fillRect(i * 42, ground - 30 - (i * 37 % 70), 32, 200)
      box(-20, ground, W + 40, 260, '#3d5a32'); box(pad - 40, ground, 80, 8, '#cf4a45'); box(pad - 12, ground, 24, 8, '#f4efdf')
    }
    items.forEach(o => {
      const oy = 440 - (o.alt - alt)
      if (o.bad) text('ゴ', o.x, oy + 10, 32, '#ff6b6b')
      else { g.fillStyle = '#e6c272'; g.beginPath(); g.ellipse(o.x, oy, Math.abs(Math.cos(alt / 30)) * 9 + 3, 12, 0, 0, 7); g.fill() }
    })
    bits.forEach(p => { g.globalAlpha = p.a; box(p.x - 3, p.y - 3, 6, 6, p.color) }); g.globalAlpha = 1
    if (mode === 'chute' || (mode === 'end' && hull && alt === 0)) {
      g.fillStyle = '#cf4a45'; g.beginPath(); g.arc(x, 370, 38, Math.PI, 0); g.fill()
      g.strokeStyle = '#f4efdf'; g.beginPath(); g.moveTo(x - 38, 370); g.lineTo(x, 410); g.lineTo(x + 38, 370); g.stroke()
    }
    box(x - 9, 410, 18, 40, '#f4efdf'); box(x - 4, 420, 8, 8, '#122a43')
    g.fillStyle = '#cf4a45'; g.beginPath(); g.moveTo(x - 9, 410); g.lineTo(x, 390); g.lineTo(x + 9, 410); g.fill()
    box(x - 17, 436, 8, 14, '#cf4a45'); box(x + 9, 436, 8, 14, '#cf4a45')
    g.restore()
    if (freeze) box(0, 0, W, H, 'rgba(120,60,200,.28)')
    text(`${Math.round(alt)} m`, 16, 34, 24, '#f4efdf', 'left')
    text(`${'♥'.repeat(Math.max(0, hull))}  ◉ ${coins}`, 16, 58, 16, '#e6c272', 'left')
    text(`⏸ STOP ×${charges}`, W - 16, 34, 16, '#d9b8ff', 'right')
    if (mode === 'boost') box(16, 70, fuel * 20, 8, '#ffb347')
    if (mode === 'chute') text(`pad ${pad < x - 20 ? '◀' : pad > x + 20 ? '▶' : '▼'}   wind ${wind > 0 ? '→' : '←'}`, W / 2, 100)
    if (msgT > 0) { box(20, 118, W - 40, 36, '#0b1726dd'); text(msg, W / 2, 141, 14, '#cfe6ff') }
    if (mode === 'title') {
      box(30, 150, W - 60, 220, '#0b1726ee')
      text('APOGEE', W / 2, 200, 44, '#e6c272')
      ;['Space / tap: ignite and deploy', 'A D, ← → or drag: steer', 'Shift / STOP: freeze time', 'Grab coins. Dodge ゴ. Land on the pad.', `best ${best}   ▶ Space or tap`].forEach((s, i) => text(s, W / 2, 238 + i * 27, 14))
    }
    if (mode === 'power') {
      text('Hit the gold zone', W / 2, 220, 20)
      box(90, 240, 300, 22, '#0b1726'); box(218, 240, 44, 22, '#e6c272')
      box(90 + 150 + Math.sin(time * 3.2) * 148 - 2, 232, 5, 38, '#fff')
    }
    if (mode === 'end') {
      box(30, 170, W - 60, 250, '#0b1726ee')
      text(`SCORE ${score}`, W / 2, 218, 34, '#e6c272'); text(`apogee ${Math.round(apogee)} m · coins ${coins}`, W / 2, 248)
      notes.forEach(([n, p], i) => text(`${n}  +${p}`, W / 2, 282 + i * 26, 14))
      text(`best ${best}`, W / 2, 360); text('Space / tap to regress ↻', W / 2, 394, 14, '#efa39e')
    }
  }
  let id, last = performance.now()
  const loop = now => { step(clamp((now - last) / 1000, 0, .04)); last = now; draw(); id = requestAnimationFrame(loop) }
  reset(); id = requestAnimationFrame(loop)
  return () => { cancelAnimationFrame(id); removeEventListener('keydown', key); removeEventListener('keyup', key); audio?.close(); root.innerHTML = '' }
}
