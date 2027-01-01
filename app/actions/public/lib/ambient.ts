// The pixels that drift behind each section, each world in its own way
// (home/sections.ts says which). A flock is real birds: loose Vs of them,
// three pixels each, crossing the sky and flapping.

/**
 * How a section's pixels move. flock is birds crossing the sky, rise floats up
 * (dust, embers), orbit circles the middle, fall rains down like a scrolling
 * log, motes drift out and get pulled back (nothing leaves), rush streams out
 * to the sides.
 */
export type Ambient = 'flock' | 'rise' | 'orbit' | 'fall' | 'motes' | 'rush'

interface Mote {
  x: number
  y: number
  vx: number
  vy: number
  kind?: Ambient
}

/** What the drifting pixels need to know about the screen. */
export interface Sky {
  W: number
  H: number
  /** the background's cell, px */
  cell: number
  /** the middle of the section's shape, or of the screen */
  cx: number
  cy: number
  pointer: { x: number; y: number } | null
  /** whether there are words over a point, or near it: nothing is drawn there */
  words: (x: number, y: number) => boolean
}

/** One V of birds: how many, how high (a share of the screen), where it starts, px per second. */
const FLOCK = [
  { birds: 9, height: 0.24, start: 0.35, speed: 34 },
  { birds: 5, height: 0.5, start: 0.95, speed: 27 },
  { birds: 7, height: 0.72, start: 0.6, speed: 40 },
]
/** how near the pointer makes a bird swerve, px */
const SHY = 110

/**
 * Every pixel of the flock, `size` px each. It comes from the time alone, so
 * there's nothing to keep between frames.
 */
export function flock(now: number, { W, H, pointer, words }: Sky, size: number): [number, number][] {
  let pixels: [number, number][] = []
  for (let [v, group] of FLOCK.entries()) {
    let rows = Math.ceil((group.birds - 1) / 2)
    let length = (rows * 6 + 3) * size
    // round and round: out at the right edge, back in at the left
    let lead = ((group.start * W + (now / 1000) * group.speed) % (W + length * 2)) - size
    for (let i = 0; i < group.birds; i++) {
      // the first bird leads, the rest trail it on either side, none quite in line
      let row = Math.ceil(i / 2)
      let side = i % 2 ? 1 : -1
      let x = lead - row * 6 * size + Math.sin(now / 1900 + i * 2.1) * size
      let y = group.height * H + side * row * 3 * size + Math.sin(now / 1300 + i * 1.3 + v) * size
      if (pointer) {
        let dx = x - pointer.x
        let dy = y - pointer.y
        let d = Math.hypot(dx, dy) || 1
        if (d < SHY) {
          x += (dx / d) * (SHY - d)
          y += (dy / d) * (SHY - d)
        }
      }
      // a few beats, then a glide
      let gliding = Math.sin(now / 1100 + i * 0.9 + v * 2) > 0.45
      let wings = gliding ? 0 : Math.round(Math.sin(now / 95 + i * 1.7) * 1.3)
      let bird: [number, number][] = [[x, y], [x - size, y - wings * size], [x + size, y - wings * size]]
      // a bird behind the words is gone altogether: half of one is a speck
      if (!bird.some(([bx, by]) => words(bx, by))) pixels.push(...bird)
    }
  }
  return pixels
}

export function createAmbient(count = 240) {
  let motes: Mote[] = Array.from({ length: count }, () => ({ x: 0, y: 0, vx: 0, vy: 0 }))

  /** Puts a pixel back where its kind comes in. */
  function enter(m: Mote, kind: Ambient, { W, H, cell, cx, cy }: Sky) {
    let r = Math.random
    m.kind = kind
    if (kind === 'rise') Object.assign(m, { x: r() * W, y: H + r() * H * 0.4, vx: 0, vy: -(0.3 + r() * 0.7) })
    else if (kind === 'fall') Object.assign(m, { x: Math.floor((r() * W) / cell) * cell, y: -r() * H, vx: 0, vy: 1.5 + r() * 2.5 })
    else if (kind === 'orbit') Object.assign(m, { x: r() * Math.PI * 2, y: Math.min(W, H) * (0.25 + r() * 0.22), vx: 0.002 + r() * 0.004, vy: 0 })
    else if (kind === 'motes') Object.assign(m, { x: cx + (r() - 0.5) * 40, y: cy + (r() - 0.5) * 40, vx: (r() - 0.5) * 3, vy: (r() - 0.5) * 3 })
    else Object.assign(m, { x: cx, y: H * (0.55 + r() * 0.45), vx: (r() < 0.5 ? -1 : 1) * (1 + r() * 2), vy: 0 })
  }

  /** Moves everything on by a frame and draws it. */
  return (kind: Ambient, sky: Sky, now: number, draw: (x: number, y: number, width: number, height: number) => void) => {
    let { W, H, cell, cx, cy, words } = sky
    let size = Math.max(2, Math.round(cell * 0.5))
    if (kind === 'flock') {
      for (let [x, y] of flock(now, sky, size)) draw(x, y, size, size)
      return
    }
    for (let m of motes) {
      if (m.kind !== kind) enter(m, kind, sky)
      m.x += m.vx
      if (kind === 'orbit') {
        let x = cx + Math.cos(m.x) * m.y
        let y = cy + Math.sin(m.x) * m.y * 0.45
        if (!words(x, y)) draw(x, y, size, size)
        continue
      }
      m.y += m.vy
      // pulled back toward the middle: nothing leaves the frame
      if (kind === 'motes') {
        m.vx += (cx - m.x) * 0.0006
        m.vy += (cy - m.y) * 0.0006
      }
      if (kind === 'rush') m.vx *= 1.03
      if (m.x < -60 || m.x > W + 60 || m.y < -H || m.y > H * 1.5) enter(m, kind, sky)
      if (!words(m.x, m.y)) draw(m.x, m.y, size, kind === 'fall' ? size * 3 : size)
    }
  }
}
