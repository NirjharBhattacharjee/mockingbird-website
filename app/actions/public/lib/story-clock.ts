// The edit's clock, in the wordmark's own pixels. A pixel that comes on flares,
// and one that goes off shrinks away.

import { bands, mix, readPalette, rgb } from './palette.ts'
import { layout, measure } from './pixel-font.ts'

const COLS = measure('0:00')
const ROWS = 10

export function createStoryClock(canvas: HTMLCanvasElement) {
  let ctx = canvas.getContext('2d')!
  /** how lit each pixel is, and how lit it should be, 0 to 1 */
  let lit = new Float32Array(COLS * ROWS)
  let goal = new Float32Array(COLS * ROWS)
  let band = new Uint8Array(COLS * ROWS)
  let shown = ''
  let cell = 8
  let colors = readColors()

  function readColors() {
    let palette = readPalette()
    return { bands: bands(palette, palette.sky), crest: palette.crest, bg: palette.bg }
  }

  return {
    resize() {
      let dpr = Math.min(window.devicePixelRatio || 1, 2)
      cell = canvas.clientHeight / ROWS
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    },
    restyle() {
      colors = readColors()
    },
    /** Shows a time like 1:34. True while its pixels are still on their way. */
    draw(text: string): boolean {
      if (text !== shown) {
        shown = text
        goal.fill(0)
        for (let c of layout(text)) {
          let i = c.y * COLS + c.x
          goal[i] = 1
          band[i] = c.band
        }
      }
      let moving = false
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      let gap = cell >= 7 ? 1 : 0.5
      for (let i = 0; i < lit.length; i++) {
        if (lit[i] !== goal[i]) {
          lit[i] += (goal[i] - lit[i]) * 0.24
          if (Math.abs(goal[i] - lit[i]) < 0.02) lit[i] = goal[i]
          else moving = true
        }
        if (!lit[i]) continue
        let size = (cell - gap) * (goal[i] ? 1 : lit[i])
        let x = (i % COLS) * cell + (cell - gap - size) / 2
        let y = Math.floor(i / COLS) * cell + (cell - gap - size) / 2
        ctx.fillStyle = rgb(goal[i] ? mix(colors.crest, colors.bands[band[i]], lit[i]) : colors.bands[band[i]])
        ctx.fillRect(x, y, size, size)
      }
      return moving
    },
  }
}
