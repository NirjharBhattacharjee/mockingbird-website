// A pen for the background: pixels are batched by color, so each color is one
// path and one fill however many pixels it has.

import { type RGB, rgb } from './palette.ts'

export type Pen = ReturnType<typeof createPen>

export function createPen() {
  // the colors' strings are kept
  let strings = new Map<number, string>()
  let batch = new Map<string, number[]>()

  return {
    css(c: RGB) {
      let k = (c[0] << 16) | (c[1] << 8) | c[2]
      let str = strings.get(k)
      if (!str) {
        if (strings.size > 4096) strings.clear()
        strings.set(k, (str = rgb(c)))
      }
      return str
    },
    paint(color: string, x: number, y: number, width: number, height = width) {
      let b = batch.get(color)
      if (!b) batch.set(color, (b = []))
      // whole pixels, so edges stay crisp (no antialiasing)
      b.push(Math.round(x), Math.round(y), width, height)
    },
    /** Puts everything painted since the last time on a canvas. */
    flush(ctx: CanvasRenderingContext2D) {
      for (let [color, b] of batch) {
        if (!b.length) continue
        ctx.fillStyle = color
        ctx.beginPath()
        for (let i = 0; i < b.length; i += 4) ctx.rect(b[i], b[i + 1], b[i + 2], b[i + 3])
        ctx.fill()
        b.length = 0
      }
      // colors from flights long past
      if (batch.size > 512) batch.clear()
    },
  }
}
