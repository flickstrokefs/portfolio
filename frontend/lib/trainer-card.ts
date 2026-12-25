// Original trainer card. Put your own image at public/assets/my-card.png to use it instead.
export function drawTrainerCard(onReady: (c: HTMLCanvasElement) => void) {
  const c = document.createElement('canvas'); c.width = 1000; c.height = 1400
  const g = c.getContext('2d')!
  const box = (x: number, y: number, w: number, h: number, f: string) => { g.fillStyle = f; g.fillRect(x, y, w, h) }
  const text = (s: string, x: number, y: number, size: number, f = '#171b20') => { g.fillStyle = f; g.font = `bold ${size}px monospace`; g.fillText(s, x, y) }
  box(0, 0, 1000, 1400, '#e6c272'); box(40, 40, 920, 1320, '#f4efdf')
  text('SUDHANSHU', 80, 140, 80); text('HP 926', 730, 135, 50, '#a6312f')
  box(80, 180, 840, 580, '#122a43')
  // an original bot creature
  box(360, 330, 280, 240, '#a9c5dc'); box(410, 400, 60, 60, '#171b20'); box(530, 400, 60, 60, '#171b20')
  box(490, 250, 20, 80, '#a9c5dc'); box(470, 220, 60, 40, '#cf4a45'); box(390, 570, 60, 90, '#a9c5dc'); box(550, 570, 60, 90, '#a9c5dc')
  text('ゴゴゴゴ', 110, 260, 60, '#efa39e'); text('ゴゴゴ', 680, 720, 60, '#efa39e')
  text('TYPE: MAKER / INCARNATION', 80, 830, 40)
  text('⚡ Solder Strike          60', 80, 940, 46); text('Breaks it, then fixes it.', 80, 995, 34)
  text('★ Third Way to Survive  120', 80, 1100, 46); text('Debugs until the scenario ends.', 80, 1155, 34)
  text('weakness: 8 a.m. class', 80, 1300, 34, '#67655d')
  const img = new Image()
  img.onload = () => { g.drawImage(img, 0, 0, 1000, 1400); onReady(c) }
  img.onerror = () => onReady(c)
  img.src = '/assets/my-card.png'
}
