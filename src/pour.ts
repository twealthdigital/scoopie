// Three pours, all falling from the top: wine floods the screen, white runs over it, wine lands on top.
// Every edge is a moving curve, so there is never a flat line, at rest or in motion.
type Layer = { color: string; shine?: string; rest: number; start: number; time: number; phase: number
  drips: number[][] } // [x (0-1), half width (0-1 of width), extra length (0-1 of height), delay]

const layers: Layer[] = [
  { color: '#72092b', rest: 1.12, start: 0, time: .9, phase: 0,
    drips: [[.2, .07, .2, 0], [.55, .09, .28, .05], [.85, .06, .18, .1]] },
  { color: '#ffffff', shine: '#ffe6c2', rest: .68, start: .5, time: 1.2, phase: 2.1,
    drips: [[.11, .05, .1, .25], [.3, .045, .15, .1], [.5, .065, .06, .35], [.69, .047, .14, .15], [.88, .05, .08, .3]] },
  { color: '#72092b', shine: '#b8456a', rest: .085, start: 1.15, time: .9, phase: 4.4,
    drips: [[.1, .05, .15, .3], [.29, .05, .27, .1], [.48, .05, .12, .4], [.73, .055, .13, .2], [.92, .042, .24, .35]] },
]

const clamp = (v: number) => Math.min(Math.max(v, 0), 1)
const ease = (v: number) => v < .5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2

export function drawPour(c: CanvasRenderingContext2D, w: number, h: number, t: number) {
  c.fillStyle = '#fff'
  c.fillRect(0, 0, w, h)
  for (const l of layers) {
    const p = ease(clamp((t - l.start) / l.time))
    if (p === 0) continue
    const swell = 1 + 2.2 * (1 - p) // bigger waves while the liquid is moving
    const front = (x: number) => -70 + p * (l.rest * h + 70) + swell * p *
      (11 * Math.sin(x / w * 9 + l.phase + t * 2 * (1 - p)) + 6 * Math.sin(x / w * 23 + l.phase * 2))
    const drips = l.drips.map(([at, half, len, delay]) =>
      ({ x: at * w, r: half * Math.min(w, 560), len: len * h * ease(clamp((t - l.start - delay) / 1.3)) }))
    const edge = (x: number) => {
      let extra = 0
      for (const d of drips) {
        const dx = Math.abs(x - d.x), flare = d.r * .9
        let y = 0
        // A young drip is a soft bulge; once long enough it becomes a neck with a round tip
        if (d.len < d.r) y = d.len * Math.max(0, 1 - (dx / (d.r + flare)) ** 2) ** 2
        else if (dx < d.r) y = d.len - d.r + Math.sqrt(d.r * d.r - dx * dx)
        else if (dx < d.r + flare) y = Math.min(flare, d.len - d.r) * (1 - (dx - d.r) / flare) ** 2.4
        extra = Math.max(extra, y)
      }
      return front(x) + extra
    }
    c.fillStyle = l.color
    c.beginPath()
    c.moveTo(0, -80)
    for (let x = 0; x <= w + 1; x++) c.lineTo(x, edge(x))
    c.lineTo(w + 1, -80)
    c.fill()
    if (!l.shine) continue
    c.strokeStyle = l.shine
    c.lineCap = 'round'
    c.lineWidth = 5
    for (const d of drips) {
      const top = front(d.x) + 18, end = front(d.x) + d.len - d.r * 1.3
      if (end <= top) continue
      c.beginPath()
      c.moveTo(d.x - d.r * .45, top)
      c.lineTo(d.x - d.r * .45, end)
      c.stroke()
    }
  }
}
