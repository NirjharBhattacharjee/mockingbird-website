// The ground everything else is drawn on: background dots that twinkle, a level
// meter along the bottom edge (meter.ts), the warmth the pointer leaves, the
// square ripple of a click, and the ring a film's cut sends out. It keeps clear
// of the page's words (quiet.ts). The home page has all of it (pixel-field.ts),
// the docs a calmer one (docs-field.ts).

import { createMeter } from './meter.ts'
import { hash } from './noise.ts'
import { type Palette, type RGB, mix } from './palette.ts'
import type { Pen } from './pen.ts'
import { measure } from './pixel-font.ts'
import { WORDS } from './quiet.ts'

/** the film's meter, quiet to loud: how much of the section's color */
const METER = [0.13, 0.18, 0.24, 0.3, 0.37, 0.45]
/** how many cells a cut's ring goes before it's gone, and how long that takes */
const PULSE = 9
const PULSE_MS = 600
/** Its cell, px: the home page's wordmark fits across the screen in them. */
export function cellSize(): number {
  let vw = Math.min(window.innerWidth, 1280)
  return Math.max(4, Math.min(10, Math.floor((vw - 40) / (measure('mockingbird') + 4))))
}

/** A background dot, on the grid. */
interface Star {
  x: number
  y: number
  bright: boolean
  /** how fast it twinkles, if it does, and where in its twinkle it starts */
  rate: number
  phase: number
}

// a twinkling dot is out while the sine of its clock is under -0.3
const OUT = -0.3
const LOW = Math.PI + Math.asin(-OUT)
const HIGH = 2 * Math.PI - Math.asin(-OUT)

/** How long until a dot goes out or comes back, s. */
export function untilTwinkle(t: number, rate: number, phase: number): number {
  let at = (t * rate + phase) % (2 * Math.PI)
  return ((at < LOW ? LOW : at < HIGH ? HIGH : LOW + 2 * Math.PI) - at) / rate
}

/** How the ground differs from the home page's. */
interface Calm {
  /** how many cells have a dot, 0 to 1 */
  dots: number
  /** how fast they twinkle, times the home page's */
  pace: number
}

/** What a frame of it needs to know. */
interface Frame {
  now: number
  dt: number
  /** reduced motion: nothing twinkles, ripples or warms up */
  still: boolean
  palette: Palette
  /** what it's drawn on */
  bg: RGB
  /** the color of a film's meter */
  hue: RGB
  /** which cells have words over them or near them (quiet.ts) */
  words: Uint8Array | null
  /** how much the meter idles without a film, 0 to 1 */
  idle: number
  /** how far the dots stretch into streaks while the bird drops, 0 to 1 */
  streak: number
}

export function createGround({ css, paint, flush }: Pen, signal: AbortSignal, calm?: Calm) {
  let { dots, pace } = calm ?? { dots: 0.018, pace: 1 }
  let cols = 0
  let rows = 0
  let C = 10
  let gap = 2
  let meter = createMeter(signal)
  let meterHue: RGB | null = null
  let stars: Star[] = []
  /** each cell's place in the meter's dither */
  let cellNoise = new Float32Array(0)
  let heat = new Float32Array(0)
  /** whether the last frame still had warm cells */
  let warmth = false
  let ripples: { x: number; y: number; at: number }[] = []
  /** the last cut's ring: the film's frame, how far the page was scrolled, and when */
  let pulse = { box: new DOMRect(), scroll: 0, at: -1e9 }

  const square = (x: number, y: number, color: string) => paint(color, x * C, y * C, C - gap)

  function resize(width: number, height: number, cell: number, between: number) {
    ;[cols, rows, C, gap] = [width, height, cell, between]
    stars = []
    cellNoise = new Float32Array(cols * rows)
    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        let r = (cellNoise[y * cols + x] = hash(x, y))
        if (r >= dots) continue
        stars.push({ x, y, bright: hash(x, y, 2) > 0.92, rate: hash(x, y, 3) < 0.25 ? (0.4 + hash(x, y, 4)) * pace : 0, phase: r * 40 })
      }
    }
    heat = new Float32Array(cols * rows)
  }

  /** Warms the cells around one, those nearest it most. */
  function warm(cx: number, cy: number, radius: number, strength: number) {
    for (let y = cy - radius; y <= cy + radius; y++) {
      for (let x = cx - radius; x <= cx + radius; x++) {
        if (x < 0 || y < 0 || x >= cols || y >= rows) continue
        let d = Math.hypot(x - cx, y - cy) / radius
        if (d > 1 || Math.random() > (1 - d) * strength) continue
        let i = y * cols + x
        heat[i] = Math.max(heat[i], 0.55 + 0.45 * (1 - d))
        warmth = true
      }
    }
  }

  /** Draws a frame of it. */
  function draw(ctx: CanvasRenderingContext2D, { now, dt, still, palette, bg, hue, words, idle, streak }: Frame) {
    let t = still ? 0 : now / 1000
    let dim = css(palette.dim)
    let mid = css(palette.mid)
    let lit = css(palette.lit)
    let crest = css(palette.crest)

    let { heights, loud, on } = meter.step(still ? 0 : now, dt, cols, rows, C, idle)
    // a film's meter takes the section's color, and is brighter where it's louder
    meterHue = meterHue ? mix(meterHue, hue, 0.1) : hue
    let ramp = on ? METER.map((share) => css(mix(bg, meterHue!, share))) : []

    for (let star of stars) {
      let { x, y, bright, rate, phase } = star
      if (rows - y <= heights[x] + 1 && heights[x] > 0.5) continue
      if (rate && !still && Math.sin(t * rate + phase) <= OUT) continue
      if (words?.[y * cols + x]) continue
      let color = bright ? mid : dim
      if (streak) paint(color, x * C, y * C, C - gap, (C - gap) * (1 + streak * 3))
      else square(x, y, color)
    }
    for (let x = 0; x < cols; x++) {
      let mh = heights[x]
      if (mh <= 0.5) continue
      for (let depth = 1; depth <= mh + 1 && depth <= rows; depth++) {
        let y = rows - depth
        // thick at the bottom, thinning out toward the top
        let q = 1 - (depth - 1) / Math.max(mh, 1)
        if (words?.[y * cols + x] || cellNoise[y * cols + x] >= (on ? 0.1 + 0.7 * q : 0.18 + 0.78 * q)) continue
        square(x, y, on ? ramp[Math.round(loud[x] * (0.4 + 0.6 * q) * (METER.length - 1))] : q > 0.75 ? mid : dim)
      }
    }

    if (still) return flush(ctx)
    // ripples: expanding square rings, dithered
    for (let rp of ripples) {
      let radius = Math.floor((now - rp.at) / 38)
      if (radius < 0) continue
      for (let y = rp.y - radius; y <= rp.y + radius; y++) {
        for (let x = rp.x - radius; x <= rp.x + radius; x++) {
          if (Math.max(Math.abs(x - rp.x), Math.abs(y - rp.y)) !== radius) continue
          if (x < 0 || y < 0 || x >= cols || y >= rows || (x + y) % 2) continue
          heat[y * cols + x] = Math.max(heat[y * cols + x], 0.95 - radius * 0.035)
        }
      }
    }
    // a cut in the film that's playing: a thin ring sets off from its edges, over
    // the top and down both sides (its caption is under it), thinning out as it
    // goes. Cuts that come faster than it fades share one, so it never flickers.
    let cut = meter.cut()
    if (cut && now - pulse.at > PULSE_MS) pulse = { box: cut, scroll: scrollY, at: now }
    if (now - pulse.at < PULSE_MS) {
      let { box, scroll, at } = pulse
      let gone = (now - at) / PULSE_MS
      let out = Math.floor(gone * PULSE) + 1
      let left = Math.floor(box.left / C) - out
      let right = Math.ceil(box.right / C) - 1 + out
      let top = Math.floor((box.top + scroll - scrollY) / C) - out
      let bottom = Math.floor((box.bottom + scroll - scrollY) / C)
      let color = css(mix(bg, meterHue, 0.6 * (1 - gone)))
      let dot = (x: number, y: number) => {
        if (x < 0 || y < 0 || x >= cols || y >= rows) return
        let i = y * cols + x
        if (!words?.[i] && cellNoise[i] < 0.9 - 0.6 * gone) square(x, y, color)
      }
      for (let x = left; x <= right; x++) dot(x, top)
      for (let y = top + 1; y < bottom; y++) {
        dot(left, y)
        dot(right, y)
      }
    }
    ripples = ripples.filter((rp) => now - rp.at < 38 * 22)

    warmth = false
    let cool = 0.93 ** (dt / 16.7)
    for (let i = 0; i < heat.length; i++) {
      let h = heat[i]
      if (h < 0.1) continue
      warmth = true
      heat[i] = h * cool
      // near the words the pointer still leaves its light, and over them not even that
      if (words?.[i] === WORDS) continue
      square(i % cols, Math.floor(i / cols), h > 0.85 ? crest : h > 0.6 ? lit : h > 0.35 ? mid : dim)
    }
    flush(ctx)
  }

  /** Sets off a ripple from a cell. */
  function ripple(x: number, y: number, at: number) {
    ripples.push({ x, y, at })
  }

  /** How long it stays as it is, ms: 0 while something's moving. */
  function rest(now: number): number {
    if (warmth || ripples.length || meter.busy() || now - pulse.at < PULSE_MS) return 0
    let next = Infinity
    for (let { rate, phase } of stars) if (rate) next = Math.min(next, untilTwinkle(now / 1000, rate, phase))
    return next * 1000
  }

  return { resize, warm, ripple, draw, rest }
}
