// A picture's mosaic: the picture drawn a few dozen cells wide, on a canvas over
// it. Cells clear one by one along a front that crosses it left to right, like a
// playhead, each with a glint as it goes.

import { solid } from './ink.ts'
import { type Palette, type RGB, mix, readPalette } from './palette.ts'

const COLS = 96
/** How long the front takes to cross, and one cell to clear once it gets there, ms. */
const CROSS = 620
const CLEAR = 260

export interface Mosaic {
  canvas: HTMLCanvasElement
  cols: number
  rows: number
  cells: RGB[]
}

// Stable noise in [0, 1) for a cell.
function noise(x: number, y: number): number {
  let h = Math.imul((x * 374761393 + y * 668265263) ^ 0x5bd1e995, 1274126177)
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296
}

/** The cells of a picture that has loaded, `cols` across. */
export function sample(img: HTMLImageElement, cols = COLS): { cols: number; rows: number; cells: RGB[] } {
  let rows = Math.max(1, Math.round((cols * img.naturalHeight) / img.naturalWidth))
  let canvas = document.createElement('canvas')
  canvas.width = cols
  canvas.height = rows
  let ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, cols, rows)
  let data = ctx.getImageData(0, 0, cols, rows).data
  let cells: RGB[] = []
  for (let i = 0; i < data.length; i += 4) cells.push([data[i], data[i + 1], data[i + 2]])
  return { cols, rows, cells }
}

/** When the front reaches a cell, in ms from the start. */
const reach = (x: number, y: number, cols: number) => (x / cols) * CROSS * 0.8 + noise(x, y) * CROSS * 0.2

/**
 * Plays over `frame`: 'cover' lays the cells down, 'clear' takes them off.
 * Resolves when it's done, or at once when `signal` ends it.
 */
export function play(frame: HTMLElement, { cols, rows, cells }: ReturnType<typeof sample>, way: 'cover' | 'clear', signal: AbortSignal): Promise<void> {
  let canvas = frame.querySelector('canvas') ?? frame.appendChild(document.createElement('canvas'))
  canvas.setAttribute('aria-hidden', 'true')
  if (canvas.width !== cols || canvas.height !== rows) Object.assign(canvas, { width: cols, height: rows })
  let ctx = canvas.getContext('2d', { willReadFrequently: true })!
  let palette: Palette = readPalette()
  let pace = way === 'cover' ? 0.5 : 1
  // thousands of cells a frame: written into an image, and copied over in one go
  let image = ctx.getImageData(0, 0, cols, rows)
  let pixels = new Uint32Array(image.data.buffer)
  let paint = (i: number, glint: number) => {
    pixels[i] = solid(...(glint > 0 ? mix(cells[i], palette.crest, glint) : cells[i]))
  }
  if (way === 'clear') {
    for (let i = 0; i < pixels.length; i++) paint(i, 0)
    ctx.putImageData(image, 0, 0)
  }
  let start = performance.now()
  return new Promise((resolve) => {
    let end = () => {
      if (way === 'clear') canvas.remove()
      resolve()
    }
    let frameAt = (now: number) => {
      if (signal.aborted) return end()
      let t = (now - start) / pace
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          let q = (t - reach(x, y, cols)) / CLEAR
          if (way === 'cover') {
            if (q > 0) paint(y * cols + x, Math.max(0, 0.5 - q))
          } else if (q >= 1) pixels[y * cols + x] = 0
          else if (q > 0) paint(y * cols + x, Math.sin(Math.PI * q) * 0.55)
        }
      }
      ctx.putImageData(image, 0, 0)
      if (t < CROSS + CLEAR) requestAnimationFrame(frameAt)
      else end()
    }
    requestAnimationFrame(frameAt)
  })
}
