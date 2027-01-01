// The landing. The app's window on the first screen shows a request that has
// just been typed (the picture `ask`). Scroll, and the wordmark's pixels pour
// down into it and pile up into the edit that came back (the picture `editor`,
// underneath), which then sharpens like every other picture. Scroll back up and
// they fly back into the word.
//
// The window has as many columns as the word, so every pixel falls straight
// down. The letters drain from their feet and the window fills from its floor.

import { sample } from './mosaic.ts'
import { type RGB, mix } from './palette.ts'

/** px per ms²: a pixel reaches the bottom of the window in about 0.7s */
const GRAVITY = 0.0047
/** ms from the first letter letting go to the last */
const SWEEP = 260
/** ms between two pixels landing on each other */
const STACK = 8
/** ms a pixel glows after it lands */
const COOL = 300
/** ms for the window to turn back into pixels before they leave it */
const COVER = 200

export type Place = 'word' | 'window'

/** Where the word and the window are, in px from the top of the screen. */
export interface Ground {
  word: { x: number; y: number; cell: number }
  window: { x: number; y: number; cellW: number; cellH: number }
}

/** When everything happens, in ms. One entry for each cell of the window, row by row. */
export interface Plan {
  /** the word's cell each pixel belongs to */
  of: Uint16Array
  leave: Float32Array
  land: Float32Array
  /** for each cell of the word: when it's gone from it (pouring), or back in it (lifting) */
  turn: Float32Array
  /** for each column: when it's full and shows the finished edit */
  full: Float32Array
  end: number
}

// Stable noise in [0, 1).
function noise(x: number, y: number): number {
  let h = Math.imul((x * 374761393 + y * 668265263) ^ 0x2f6e2b1, 1274126177)
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296
}

/** For each column of the window, the word's cells that feed it, feet first. */
export function feeds(word: { x: number; y: number }[], cols: number): number[][] {
  let byCol = Array.from({ length: cols }, () => [] as number[])
  word.forEach((c, i) => byCol[c.x].push(i))
  for (let list of byCol) list.sort((a, b) => word[b].y - word[a].y)
  // the gaps between letters are fed by the nearest column that has any
  return byCol.map((_, c) => {
    for (let d = 0; d < cols; d++) for (let at of [c - d, c + d]) if (byCol[at]?.length) return byCol[at]
    return []
  })
}

export function plan(word: { x: number; y: number }[], cols: number, rows: number, at: Ground, to: Place): Plan {
  let of = new Uint16Array(cols * rows)
  let leave = new Float32Array(cols * rows)
  let land = new Float32Array(cols * rows)
  let turn = new Float32Array(word.length).fill(to === 'window' ? 0 : Infinity)
  let full = new Float32Array(cols)
  let end = 0
  let drop = (row: number, j: number) => Math.max(1, at.window.y + row * at.window.cellH - at.word.y - word[j].y * at.word.cell)
  let longest = Math.sqrt((2 * (at.window.y + rows * at.window.cellH - at.word.y)) / GRAVITY)
  feeds(word, cols).forEach((feed, c) => {
    let sweep = c / cols
    for (let row = 0; row < rows; row++) {
      let i = row * cols + c
      let up = rows - 1 - row
      let j = (of[i] = feed[Math.floor((up * feed.length) / rows)])
      if (to === 'window') {
        land[i] = sweep * SWEEP + longest + up * STACK + noise(c, row) * 40
        leave[i] = land[i] - Math.sqrt((2 * drop(row, j)) / GRAVITY)
        turn[j] = Math.max(turn[j], leave[i])
        full[c] = Math.max(full[c], land[i])
      } else {
        // the top of the pile goes first
        leave[i] = COVER + sweep * 160 + row * 5 + noise(c, row) * 40
        land[i] = leave[i] + 240 + drop(row, j) * 0.3
        turn[j] = Math.min(turn[j], land[i])
      }
    }
  })
  for (let t of to === 'window' ? full : land) end = Math.max(end, t)
  return { of, leave, land, turn, full, end: to === 'window' ? end + COOL : end }
}

export type Landing = NonNullable<ReturnType<typeof createLanding>>

/** `ground` says where the word is; the window is `box` itself (home/top.tsx). */
export function createLanding(box: HTMLElement, word: { x: number; y: number }[], cols: number, ground: () => Ground['word'], signal: AbortSignal) {
  let before = box.querySelector<HTMLElement>('.landing-before')
  let img = box.querySelector<HTMLImageElement>('.landing-after img')
  if (!before || !img) return null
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
  // the keyboard is in the finished edit: scroll to where it shows
  box.addEventListener('focusin', () => place === 'word' && box.scrollIntoView(), { signal })

  let now: Plan | null = null
  let clock = 0
  let place: Place = 'word'

  /** The finished edit shows from the left, as far as `share` of the window. */
  function show(share: number) {
    box.toggleAttribute('data-landed', share >= 1)
    before!.style.clipPath = share > 0 && share < 1 ? `inset(0 0 0 ${share * 100}%)` : ''
  }

  function rest(at: Place) {
    place = at
    now = null
    canvas.remove()
    show(at === 'window' ? 1 : 0)
  }

  function where(): Ground {
    let r = box.getBoundingClientRect()
    return { word: ground(), window: { x: r.left, y: r.top, cellW: r.width / cols, cellH: r.height / picture!.rows } }
  }

  return {
    /** Where the pixels are, or are on their way to. */
    get place() {
      return place
    },
    get moving() {
      return now !== null
    },
    /** Sends the pixels to the word or the window. False if the picture isn't there yet. */
    go(to: Place): boolean {
      if (!picture) return false
      now = plan(word, cols, picture.rows, where(), to)
      place = to
      clock = 0
      if (canvas.width !== cols || canvas.height !== picture.rows) Object.assign(canvas, { width: cols, height: picture.rows })
      cells = ctx.createImageData(cols, picture.rows)
      ctx.clearRect(0, 0, cols, picture.rows)
      box.append(canvas)
      return true
    },
    /** Puts them there at once. */
    rest,
    /** Whether a cell of the word is in the word right now. */
    holds(cell: number): boolean {
      if (!now) return place === 'word'
      return place === 'window' ? clock < now.turn[cell] : clock >= now.turn[cell]
    },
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
      let pouring = place === 'window'
      let { word: from, window: to } = where()
      let data = cells.data
      let size = Math.ceil(to.cellW)
      let put = (i: number, [r, g, b]: RGB, alpha: number) => {
        data[i * 4] = r
        data[i * 4 + 1] = g
        data[i * 4 + 2] = b
        data[i * 4 + 3] = alpha
      }
      for (let i = 0; i < now.of.length; i++) {
        let c = i % cols
        let row = (i - c) / cols
        let j = now.of[i]
        let mine = picture.cells[i]
        let leave = now.leave[i]
        let land = now.land[i]
        if (pouring) {
          if (clock < leave) continue
          // once a column is full, its pixels clear one by one
          let clear = now.full[c] + 60 + noise(row, c) * 240
          if (clock >= clear) {
            if (last < clear) put(i, mine, 0)
            continue
          }
          if (clock >= land) {
            if (last < land + COOL) put(i, mix(hot[j], mine, Math.min(1, (clock - land) / COOL)), 255)
            continue
          }
        } else {
          if (clock >= land) continue
          if (clock < leave) {
            if (clock >= noise(row, c) * COVER * 0.9) put(i, mine, 255)
            continue
          }
          if (last < leave) put(i, mine, 0)
        }
        // in the air: falling speeds up, flying back slows down
        let u = (clock - leave) / (land - leave)
        let way = pouring ? u : 1 - u
        let x = (from.x + word[j].x * from.cell) * (1 - way) + (to.x + c * to.cellW) * way
        let top = from.y + word[j].y * from.cell
        let y = top + (to.y + row * to.cellH - top) * way * way
        if (y > innerHeight || y < -size) continue
        // smaller in the air, so you can see the page through them
        let mid = Math.max(2, Math.round(size * (1 - 0.45 * Math.sin(Math.PI * Math.min(1, way * 1.15)))))
        paint(pouring || u > 0.5 ? hot[j] : mix(mine, hot[j], u * 2), x + (size - mid) / 2, y + (size - mid) / 2, mid)
      }
      ctx.putImageData(cells, 0, 0)
      if (pouring) {
        let full = 0
        while (full < cols && clock >= now.full[full]) full++
        show(Math.min(full / cols, 0.999))
      } else show(clock < COVER ? 1 : 0)
      if (clock >= now.end) rest(place)
    },
  }
}
