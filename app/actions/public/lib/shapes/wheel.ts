// Colour: a wheel made of the valley's own pixels, from the two pictures it's
// under. They're sorted round it by their hue, and outward by how strong they
// are. The line across the pictures decides which of them it's made of: those
// left of it as shot, those right of it graded. So the teal shrinks and the
// gold grows as the line goes left.
import type { Role } from '../palette.ts'
import { type Cell, type Part, type Shape, extrude } from '../shape-kit.ts'
import { AS_SHOT, CODE, COLS, GRADED, LIGHT, STRONG } from './valley.ts'

/** Slices of the wheel: inside each, its colours go from weak to strong. */
const SLICES = 40
/** The hole in the middle, as a share of its radius. */
const HOLE = 0.3
/** Darker than this has no hue to speak of. */
const DARK = 0.34

/** The colours in each slice, with the line `at` of the way across (0 to 1). */
export function slices(at: number): number[][] {
  let colours: number[] = []
  for (let i = 0; i < GRADED.length; i++) {
    let colour = ((i % COLS) + 0.5 < at * COLS ? AS_SHOT : GRADED).charCodeAt(i) - CODE
    if (LIGHT[colour] > DARK) colours.push(colour)
  }
  // they're numbered in their order round the wheel
  colours.sort((a, b) => a - b)
  let edge = (slice: number) => Math.floor((slice * colours.length) / SLICES)
  return Array.from({ length: SLICES }, (_, i) => colours.slice(edge(i), edge(i + 1)).sort((a, b) => STRONG[a] - STRONG[b]))
}

/** Where each group of cells is on the wheel: its slice, and how far out, 0 to 1. */
let places: { slice: number; out: number }[] = []
let line: HTMLElement | null = null
let shown = NaN
let parts: Part[] = []

function colour(at: number) {
  if (at === shown) return
  shown = at
  let round = slices(at)
  parts = [{}, ...places.map(({ slice, out }) => ({ role: `shot${round[slice][Math.floor(out * round[slice].length)]}` as Role }))]
}

export const wheel: Shape = {
  build(size) {
    let face: Cell[] = []
    places = []
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        let [u, v] = [x + 0.5 - size / 2, y + 0.5 - size / 2]
        let r = Math.hypot(u, v) / (size * 0.48)
        if (r < HOLE || r >= 1) continue
        // from the top, the way a clock goes
        let turn = (Math.atan2(u, -v) / (2 * Math.PI) + 1) % 1
        // by area, so every pixel gets as much of the wheel as the next
        places.push({ slice: Math.floor(turn * SLICES), out: (r * r - HOLE * HOLE) / (1 - HOLE * HOLE) })
        face.push({ x, y, role: 'mid', group: places.length })
      }
    }
    line = document.querySelector<HTMLElement>('#colour .compare')
    shown = NaN
    colour(0.5)
    for (let cell of face) cell.role = parts[cell.group].role!
    return extrude(face, Math.max(4, Math.round(size * 0.08)))
  },
  pose() {
    colour(Number.parseFloat(line?.style.getPropertyValue('--at') || '50') / 100)
    return parts
  },
}
