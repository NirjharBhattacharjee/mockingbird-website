// The landing. The app's window on the first screen opens on a request that has
// just been sent (the picture `hero-ask`). Once the wordmark is there, its
// pixels rain down into the window and pile up into the edit that came back (the
// picture `hero`, underneath), which then sharpens like every other picture. The
// word keeps its own: what falls are copies. It happens once.
//
// The window has a column for each of the word's, so every pixel falls straight
// down. A phone's is narrow and tall: there one column takes two of them.

import { sample } from './mosaic.ts'
import { type RGB, mix } from './palette.ts'

/** px per ms²: a pixel reaches the bottom of the window in about 0.7s */
const GRAVITY = 0.0047
/** ms from the first letter letting go to the last: as fast as they're spelled */
const SWEEP = 650
/** ms between two pixels landing on each other */
const STACK = 8
/** ms a pixel glows after it lands */
const COOL = 300
/** ms a pixel of the word flares after it lets one go */
const FLARE = 110
/** a window narrower than this is a phone's, px */
const PHONE = 600

/** Where the word and the window are, in px from the top of the screen. */
export interface Ground {
  word: { x: number; y: number; cell: number }
  window: { x: number; y: number; cellW: number; cellH: number }
}

/** When everything happens, in ms. One entry for each cell of the window, row by row. */
export interface Plan {
  /** the word's cell each pixel comes from */
  of: Uint16Array
  leave: Float32Array
  land: Float32Array
  /** for each column: when it's full and shows the finished edit */
  full: Float32Array
  end: number
}

// Stable noise in [0, 1).
function noise(x: number, y: number): number {
  let h = Math.imul((x * 374761393 + y * 668265263) ^ 0x2f6e2b1, 1274126177)
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296
}

type Spot = { x: number; y: number }

/** For each column of the window, the word's cells that feed it, feet first. The word is `across` cells wide. */
export function feeds(word: Spot[], cols: number, across = cols): number[][] {
  let byCol = Array.from({ length: cols }, () => [] as number[])
  word.forEach((c, i) => byCol[Math.floor((c.x * cols) / across)].push(i))
  for (let list of byCol) list.sort((a, b) => word[b].y - word[a].y)
  // the gaps between letters are fed by the nearest column that has any
  return byCol.map((_, c) => {
    for (let d = 0; d < cols; d++) for (let at of [c - d, c + d]) if (byCol[at]?.length) return byCol[at]
    return []
  })
}

export function plan(word: Spot[], cols: number, rows: number, at: Ground, across = cols): Plan {
  let of = new Uint16Array(cols * rows)
  let leave = new Float32Array(cols * rows)
  let land = new Float32Array(cols * rows)
  let full = new Float32Array(cols)
  let fall = (px: number) => Math.sqrt((2 * Math.max(1, px)) / GRAVITY)
  let longest = fall(at.window.y + rows * at.window.cellH - at.word.y)
  feeds(word, cols, across).forEach((feed, c) => {
    for (let row = 0; row < rows; row++) {
      let i = row * cols + c
      let up = rows - 1 - row
      let j = (of[i] = feed[Math.floor((up * feed.length) / rows)])
      land[i] = (c / cols) * SWEEP + longest + up * STACK * (cols / across) + noise(c, row) * 40
      leave[i] = land[i] - fall(at.window.y + row * at.window.cellH - at.word.y - word[j].y * at.word.cell)
      full[c] = Math.max(full[c], land[i])
    }
  })
  return { of, leave, land, full, end: Math.max(...full) + COOL }
}

export type Landing = NonNullable<ReturnType<typeof createLanding>>

/** `ground` says where the word is, `across` cells wide; the window is `box` itself (home/top.tsx). */
export function createLanding(box: HTMLElement, word: Spot[], across: number, ground: () => Ground['word'], signal: AbortSignal) {
  let before = box.querySelector<HTMLElement>('.landing-before')
  let img = box.querySelector<HTMLImageElement>('.landing-after img')
  if (!before || !img) return null
  let cols = box.clientWidth < PHONE ? across / 2 : across
  let picture: ReturnType<typeof sample> | null = null
  // the pixels that have landed, one canvas pixel each
  let canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  let ctx = canvas.getContext('2d')!
  let cells: ImageData | null = null

  let look = () => {
    if (img.naturalWidth) picture = sample(img, cols)
  }
  if (img.complete) look()
  img.addEventListener('load', look, { signal })

  let now: Plan | null = null
  let clock = 0
  let done = false
  /** when each of the word's cells last let one go */
  let gave = new Float32Array(word.length).fill(-Infinity)

  /** The finished edit shows from the left, as far as `share` of the window. */
  function show(share: number) {
    box.toggleAttribute('data-landed', share >= 1)
    before!.style.clipPath = share > 0 && share < 1 ? `inset(0 0 0 ${share * 100}%)` : ''
  }

  function rest() {
    if (done) return
    done = true
    now = null
    canvas.remove()
    show(1)
    box.dispatchEvent(new Event('landed'))
  }
  // the keyboard is in the finished edit: don't keep it waiting
  box.addEventListener('focusin', rest, { signal })

  function where(rows: number): Ground {
    let r = box.getBoundingClientRect()
    return { word: ground(), window: { x: r.left, y: r.top, cellW: r.width / cols, cellH: r.height / rows } }
  }

  return {
    get moving() {
      return now !== null
    },
    get done() {
      return done
    },
    /** Lets go. False if the picture isn't there yet. */
    go(): boolean {
      if (!picture) return false
      let { rows } = picture
      now = plan(word, cols, rows, where(rows), across)
      clock = 0
      Object.assign(canvas, { width: cols, height: rows })
      cells = ctx.createImageData(cols, rows)
      box.append(canvas)
      return true
    },
    /** The finished edit, at once. */
    rest,
    /** How much a cell of the word flares, 0 to 1, for having let a pixel go. */
    flare: (cell: number) => (now ? Math.max(0, 1 - (clock - gave[cell]) / FLARE) : 0),
    /** A color of the finished edit, `u` across and `v` down. */
    color(u: number, v: number): RGB | null {
      if (!picture) return null
      return picture.cells[Math.floor(v * picture.rows) * cols + Math.floor(u * cols)]
    },
    /** Moves everything on by `dt` ms. `hot` is the color of each of the word's cells. */
    step(dt: number, hot: RGB[], paint: (color: RGB, x: number, y: number, size: number) => void) {
      if (!now || !picture || !cells) return
      let last = clock
      clock += dt
      let { word: from, window: to } = where(picture.rows)
      let { data } = cells
      let put = (i: number, [r, g, b]: RGB, alpha: number) => {
        data[i * 4] = r
        data[i * 4 + 1] = g
        data[i * 4 + 2] = b
        data[i * 4 + 3] = alpha
      }
      for (let i = 0; i < now.of.length; i++) {
        let leave = now.leave[i]
        if (clock < leave) continue
        let c = i % cols
        let row = (i - c) / cols
        let j = now.of[i]
        let land = now.land[i]
        // once a column is full, its pixels clear one by one
        let clear = now.full[c] + 60 + noise(row, c) * 240
        if (clock >= clear) {
          if (last < clear) put(i, picture.cells[i], 0)
          continue
        }
        if (clock >= land) {
          if (last < land + COOL) put(i, mix(hot[j], picture.cells[i], Math.min(1, (clock - land) / COOL)), 255)
          continue
        }
        if (last < leave) gave[j] = clock
        // in the air: slow at first, and straight down but for the word being a little narrower
        let u = (clock - leave) / (land - leave)
        let x = lerp(from.x + word[j].x * from.cell, to.x + c * to.cellW, u)
        let y = lerp(from.y + word[j].y * from.cell, to.y + row * to.cellH, u * u)
        let size = Math.ceil(lerp(from.cell, to.cellW, u))
        if (y > innerHeight || y < -size) continue
        // smaller in the air, so you can see the page through them
        let mid = Math.max(2, Math.round(size * (1 - 0.45 * Math.sin(Math.PI * Math.min(1, u * 1.15)))))
        paint(hot[j], x + (size - mid) / 2, y + (size - mid) / 2, mid)
      }
      ctx.putImageData(cells, 0, 0)
      let full = 0
      while (full < cols && clock >= now.full[full]) full++
      show(Math.min(full / cols, 0.999))
      if (clock >= now.end) rest()
    },
  }
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
