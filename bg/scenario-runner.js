export function mountScenarioRunner(root) {
  root.innerHTML = `<div class="scenario-game-shell"><div class="scenario-game-toolbar"><span class="scenario-game-status">SCENARIO 01 / STANDBY</span><span class="scenario-game-controls">WASD / ARROWS MOVE · SPACE DASH · P PAUSE</span></div><canvas width="960" height="600" aria-label="Scenario runner game"></canvas><div class="scenario-game-actions"><button type="button" class="scenario-game-start">▶ START SCENARIO</button><button type="button" class="scenario-game-restart">↻ RESTART</button></div></div>`
  const canvas = root.querySelector('canvas')
  const g = canvas.getContext('2d')
  const startButton = root.querySelector('.scenario-game-start')
  const restartButton = root.querySelector('.scenario-game-restart')
  const status = root.querySelector('.scenario-game-status')
  const scoreForm = document.createElement('form')
  scoreForm.hidden = true
  scoreForm.className = 'game-score-form'
  scoreForm.innerHTML = '<strong>Log your score</strong><span class="game-score-result"></span><input name="player" maxlength="24" autocomplete="nickname" placeholder="Your name" required><button type="submit">ADD TO HIGH SCORES</button>'
  root.firstElementChild.append(scoreForm)
  const scoreResult = scoreForm.querySelector('.game-score-result')
  const W = canvas.width
  const H = canvas.height
  const world = { width: 1800, height: 1200 }
  const keys = new Set()
  const particles = []
  let player, nodes, hazards, wave, score, lives, running, paused, won, fragmentNoticeShown, message, messageTimer, last = performance.now(), frame
  let camera = { x: 0, y: 0 }, shake = 0

  const random = (min, max) => Math.random() * (max - min) + min
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
  const burst = (x, y, color, count = 14, speed = 100) => {
    for (let i = 0; i < count; i += 1) {
      const angle = random(0, Math.PI * 2); const velocity = random(speed * .25, speed)
      particles.push({ x, y, vx: Math.cos(angle) * velocity, vy: Math.sin(angle) * velocity, life: random(.35, .8), max: .8, color, size: random(2, 6) })
    }
  }
  const makeNode = () => ({ x: random(100, world.width - 100), y: random(100, world.height - 100), phase: random(0, 6.28) })
  const makeHazard = () => ({ x: random(120, world.width - 120), y: random(120, world.height - 120), vx: random(-75, 75), vy: random(-75, 75), radius: random(17, 25), phase: random(0, 6.28) })
  function reset() {
    scoreForm.hidden = true; delete scoreForm.dataset.shown
    player = { x: world.width / 2, y: world.height / 2, vx: 0, vy: 0, radius: 17, energy: 100, invulnerable: 0, dash: 0, trail: [] }
    wave = 1; score = 0; lives = 3; won = false; fragmentNoticeShown = false; paused = false; running = false; message = 'Collect every memory fragment'; messageTimer = 3; particles.length = 0; buildWave(); updateStatus('SCENARIO 01 / READY')
  }
  function buildWave() {
    nodes = Array.from({ length: 5 + wave * 2 }, makeNode)
    hazards = Array.from({ length: 2 + wave }, makeHazard)
    nodes = nodes.filter(node => distance(node, player) > 180)
    while (nodes.length < 5 + wave * 2) nodes.push(makeNode())
  }
  function updateStatus(text) { status.textContent = text }
  function start() { if (won) reset(); running = true; paused = false; message = 'Find the fragments'; messageTimer = 2; updateStatus(`SCENARIO ${String(wave).padStart(2, '0')} / ACTIVE`); startButton.textContent = 'Ⅱ PAUSE' }
  function restart() { reset(); start() }
  function togglePause() { if (!running || won) return; paused = !paused; startButton.textContent = paused ? '▶ RESUME' : 'Ⅱ PAUSE'; updateStatus(paused ? 'SCENARIO / PAUSED' : `SCENARIO ${String(wave).padStart(2, '0')} / ACTIVE`) }
  function dash() {
    if (!running || paused || player.energy < 35 || player.dash > 0) return
    let dx = 0; let dy = 0
    if (keys.has('arrowleft') || keys.has('a')) dx -= 1; if (keys.has('arrowright') || keys.has('d')) dx += 1; if (keys.has('arrowup') || keys.has('w')) dy -= 1; if (keys.has('arrowdown') || keys.has('s')) dy += 1
    if (!dx && !dy) dx = player.vx; dy = player.vy
    const length = Math.hypot(dx, dy) || 1
    player.vx = dx / length * 720; player.vy = dy / length * 720; player.energy -= 35; player.dash = .35; player.invulnerable = .4; shake = 10; burst(player.x, player.y, '#e6c272', 22, 260)
  }
  function step(dt) {
    if (score > 0 && message === 'Memory fragment recovered' && fragmentNoticeShown) messageTimer = 0
    if (score > 0 && message === 'Memory fragment recovered') fragmentNoticeShown = true
    if (!running || paused || won) return
    const axisX = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0)
    const axisY = (keys.has('arrowdown') || keys.has('s') ? 1 : 0) - (keys.has('arrowup') || keys.has('w') ? 1 : 0)
    const length = Math.hypot(axisX, axisY) || 1
    if (player.dash <= 0) { player.vx += axisX / length * 1250 * dt; player.vy += axisY / length * 1250 * dt; const velocity = Math.hypot(player.vx, player.vy); if (velocity > 260) { player.vx *= 260 / velocity; player.vy *= 260 / velocity } }
    player.x = Math.max(player.radius, Math.min(world.width - player.radius, player.x + player.vx * dt)); player.y = Math.max(player.radius, Math.min(world.height - player.radius, player.y + player.vy * dt)); player.vx *= Math.pow(.0008, dt); player.vy *= Math.pow(.0008, dt); player.energy = Math.min(100, player.energy + 20 * dt); player.invulnerable = Math.max(0, player.invulnerable - dt); player.dash = Math.max(0, player.dash - dt)
    player.trail.push({ x: player.x, y: player.y, life: .35 }); if (player.trail.length > 18) player.trail.shift(); player.trail.forEach(point => { point.life -= dt })
    hazards.forEach(hazard => { hazard.x += hazard.vx * dt; hazard.y += hazard.vy * dt; if (hazard.x < hazard.radius || hazard.x > world.width - hazard.radius) hazard.vx *= -1; if (hazard.y < hazard.radius || hazard.y > world.height - hazard.radius) hazard.vy *= -1; hazard.phase += dt * 2 })
    for (let i = nodes.length - 1; i >= 0; i -= 1) if (distance(player, nodes[i]) < player.radius + 22) { score += 100 * wave; burst(nodes[i].x, nodes[i].y, '#9fd7f0', 20, 190); nodes.splice(i, 1); message = 'Memory fragment recovered'; messageTimer = 1.5 }
    if (message === 'Memory fragment recovered') { message = ''; messageTimer = 0 }
    if (!player.invulnerable) for (const hazard of hazards) if (distance(player, hazard) < player.radius + hazard.radius) { lives -= 1; player.invulnerable = 1.5; player.vx = (player.x - hazard.x) * 5; player.vy = (player.y - hazard.y) * 5; shake = 14; burst(player.x, player.y, '#cf4a45', 26, 220); message = lives ? `Impact detected · ${lives} lives remain` : 'Scenario failed · press R to retry'; messageTimer = 2; if (!lives) { running = false; updateStatus('SCENARIO / FAILED'); startButton.textContent = '▶ TRY AGAIN' } }
    if (!nodes.length) { if (wave >= 3) { won = true; running = false; score += lives * 250; message = `Scenario cleared · ${score} points`; updateStatus('SCENARIO / CLEARED'); startButton.textContent = '↻ PLAY AGAIN'; burst(player.x, player.y, '#e6c272', 80, 380) } else { wave += 1; score += 500; message = `Wave ${wave} · the scenario deepens`; messageTimer = 2; buildWave(); updateStatus(`SCENARIO ${String(wave).padStart(2, '0')} / ACTIVE`) } }
    messageTimer -= dt
    particles.forEach(particle => { particle.x += particle.vx * dt; particle.y += particle.vy * dt; particle.vx *= .97; particle.vy *= .97; particle.life -= dt }); while (particles.length && particles[0].life <= 0) particles.shift()
  }
  function draw() {
    if (won && !scoreForm.dataset.shown) { scoreResult.textContent = `${score} points`; scoreForm.hidden = false; scoreForm.dataset.shown = 'true' }
    const now = performance.now(); const dt = Math.min(.04, (now - last) / 1000); last = now; step(dt); g.clearRect(0, 0, W, H)
    camera.x += (player.x - W / 2 - camera.x) * .08; camera.y += (player.y - H / 2 - camera.y) * .08; camera.x = Math.max(0, Math.min(world.width - W, camera.x)); camera.y = Math.max(0, Math.min(world.height - H, camera.y)); shake *= .86
    g.save(); g.translate(-camera.x + random(-shake, shake), -camera.y + random(-shake, shake)); g.fillStyle = '#091a2a'; g.fillRect(camera.x - 30, camera.y - 30, W + 60, H + 60)
    g.strokeStyle = 'rgba(127,178,229,.11)'; g.lineWidth = 1; for (let x = Math.floor(camera.x / 48) * 48; x < camera.x + W + 48; x += 48) { g.beginPath(); g.moveTo(x, camera.y); g.lineTo(x, camera.y + H); g.stroke() } for (let y = Math.floor(camera.y / 48) * 48; y < camera.y + H + 48; y += 48) { g.beginPath(); g.moveTo(camera.x, y); g.lineTo(camera.x + W, y); g.stroke() }
    particles.forEach(particle => { g.globalAlpha = Math.max(0, particle.life / particle.max); g.fillStyle = particle.color; g.beginPath(); g.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2); g.fill() }); g.globalAlpha = 1
    nodes.forEach(node => { const pulse = 1 + Math.sin(node.phase + now / 320) * .15; g.strokeStyle = '#9fd7f0'; g.lineWidth = 2; g.shadowColor = '#9fd7f0'; g.shadowBlur = 18; g.beginPath(); g.arc(node.x, node.y, 13 * pulse, 0, Math.PI * 2); g.stroke(); g.fillStyle = '#f4efdf'; g.beginPath(); g.arc(node.x, node.y, 4, 0, Math.PI * 2); g.fill(); g.shadowBlur = 0 })
    hazards.forEach(hazard => { g.save(); g.translate(hazard.x, hazard.y); g.rotate(hazard.phase); g.fillStyle = '#cf4a45'; g.shadowColor = '#cf4a45'; g.shadowBlur = 14; g.beginPath(); for (let i = 0; i < 8; i += 1) { const radius = i % 2 ? hazard.radius * .58 : hazard.radius; const angle = i * Math.PI / 4; g.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius) } g.closePath(); g.fill(); g.restore() })
    player.trail.forEach(point => { if (point.life <= 0) return; g.globalAlpha = point.life * .8; g.fillStyle = '#e6c272'; g.beginPath(); g.arc(point.x, point.y, 4 + point.life * 8, 0, Math.PI * 2); g.fill() }); g.globalAlpha = 1
    g.save(); g.translate(player.x, player.y); g.rotate(Math.atan2(player.vy, player.vx)); g.fillStyle = player.invulnerable && Math.floor(now / 80) % 2 ? '#f4efdf' : '#e6c272'; g.shadowColor = '#e6c272'; g.shadowBlur = 22; g.beginPath(); g.moveTo(23, 0); g.lineTo(-14, -15); g.lineTo(-8, 0); g.lineTo(-14, 15); g.closePath(); g.fill(); g.shadowBlur = 0; g.fillStyle = '#122a43'; g.beginPath(); g.arc(4, 0, 5, 0, Math.PI * 2); g.fill(); g.restore()
    g.restore(); g.fillStyle = '#f4efdf'; g.font = '14px monospace'; g.fillText(`WAVE ${wave}/3   SCORE ${String(score).padStart(5, '0')}   LIVES ${'◆'.repeat(lives)}${'◇'.repeat(3 - lives)}`, 20, 28); g.fillStyle = '#9fd7f0'; g.fillRect(20, 42, 150 * player.energy / 100, 5); g.strokeStyle = '#54748c'; g.strokeRect(20, 42, 150, 5); g.font = '11px monospace'; g.fillStyle = '#9eb6c8'; g.fillText('DASH ENERGY', 178, 47)
    if (!running || paused || won || messageTimer > 0) { g.fillStyle = 'rgba(5,15,25,.7)'; g.fillRect(0, H / 2 - 54, W, 108); g.textAlign = 'center'; g.fillStyle = '#f4efdf'; g.font = '26px monospace'; g.fillText(won ? 'SCENARIO CLEARED' : paused ? 'PAUSED' : running ? message : 'ENTER THE SCENARIO', W / 2, H / 2 - 5); g.font = '12px monospace'; g.fillStyle = '#e6c272'; g.fillText(won ? 'Press R or Play Again to run it back' : running ? 'Collect the blue fragments. Avoid the red anomalies.' : 'Press Enter or START SCENARIO', W / 2, H / 2 + 24); g.textAlign = 'left' }
    frame = requestAnimationFrame(draw)
  }
  const onKeyDown = event => { const key = event.key.toLowerCase(); if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'].includes(key)) { event.preventDefault(); keys.add(key) } if (event.code === 'Space') { event.preventDefault(); dash() } if (key === 'p') togglePause(); if (key === 'enter' && !running) start(); if (key === 'r') restart() }
  const onKeyUp = event => keys.delete(event.key.toLowerCase())
  scoreForm.onsubmit = event => { event.preventDefault(); const name = new FormData(scoreForm).get('player')?.toString().trim(); if (!name) return; root.dispatchEvent(new CustomEvent('portfolio:game-score', { detail: { game: 'scenario-runner', name, score, wave, lives } })); scoreResult.textContent = 'Score submitted'; scoreForm.querySelector('input').disabled = true; scoreForm.querySelector('button').disabled = true }
  addEventListener('keydown', onKeyDown); addEventListener('keyup', onKeyUp); startButton.onclick = () => running ? togglePause() : start(); restartButton.onclick = restart; reset(); frame = requestAnimationFrame(draw)
  return () => { cancelAnimationFrame(frame); removeEventListener('keydown', onKeyDown); removeEventListener('keyup', onKeyUp); root.innerHTML = '' }
}
