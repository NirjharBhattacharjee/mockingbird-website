// The shapes the pixel field's "transition element" re-forms into, one per
// scene. Each is drawn once on a tiny offscreen canvas, one canvas pixel per
// grid cell, and read back as cells. Most are Nerd Font icons.

import type { Role } from './palette.ts'

export interface Cell {
  x: number
  y: number
  role: Role
  /** shapes with parts number them from 1 (the engine's four stages) */
  group: number
  /** depth in cells, toward the viewer; flat shapes leave it out */
  z?: number
  /** how far into the distance, 1-3: darkens it like depth does */
  fade?: number
  /** on a ring around the middle: it orbits there, always facing you */
  ring?: { radius: number; angle: number }
}

export const FONT = '"JetBrains Mono Nerd", "JetBrains Mono Nerd Icons"'

// Nerd Font (Font Awesome / Octicons) code points
const ICON = {
  eye: '\uf06e',
  scissors: '\uf0c4',
  magic: '\uf0d0',
  eyedropper: '\uf1fb',
  terminal: '\uf489',
  film: '\uf008',
}

/** Resolves once the shapes' glyphs can be drawn on a canvas. */
export function loadShapeFonts(): Promise<unknown> {
  return document.fonts.load(`40px ${FONT}`, Object.values(ICON).join('')).catch(() => {})
}

type Draw = (ctx: CanvasRenderingContext2D, size: number) => void
interface Layer {
  role: Role
  group?: number
  draw: Draw
}

function rasterize(size: number, layers: Layer[]): Cell[] {
  let canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  let ctx = canvas.getContext('2d', { willReadFrequently: true })!
  let cells = new Map<number, Cell>()
  for (let layer of layers) {
    ctx.clearRect(0, 0, size, size)
    ctx.fillStyle = ctx.strokeStyle = '#fff'
    layer.draw(ctx, size)
    let alpha = ctx.getImageData(0, 0, size, size).data
    for (let i = 0; i < size * size; i++) {
      if (alpha[i * 4 + 3] > 110) cells.set(i, { x: i % size, y: Math.floor(i / size), role: layer.role, group: layer.group ?? 0 })
    }
  }
  return [...cells.values()]
}

/** Draws `text` with its ink centered on (cx, cy), scaled to fit a `box`-sized square. */
function glyph(ctx: CanvasRenderingContext2D, text: string, cx: number, cy: number, box: number, weight = 400) {
  ctx.font = `${weight} 100px ${FONT}`
  let m = ctx.measureText(text)
  let w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight
  let h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
  let s = box / Math.max(w, h, 1)
  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(s, s)
  ctx.fillText(text, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2)
  ctx.restore()
}

const icon = (code: string, role: Role, scale = 0.86): Layer => ({
  role,
  draw: (ctx, s) => glyph(ctx, code, s / 2, s / 2, s * scale),
})

/** Sorts a pixel of the logo into one of the bird's facet colors, by hue. */
function birdRole(r: number, g: number, b: number): Role {
  r /= 255
  g /= 255
  b /= 255
  let max = Math.max(r, g, b)
  let min = Math.min(r, g, b)
  let l = (max + min) / 2
  let hue = 0
  if (max !== min) {
    let d = max - min
    hue = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
    hue = (hue * 60 + 360) % 360
  }
  return hue > 245 && hue < 320 ? 'mauve' : hue > 205 ? 'blue' : l > 0.62 ? 'sky' : l > 0.45 ? 'teal' : 'tealDeep'
}

/** The logo downsampled to `w` cells wide, so it recolors with the flavor. */
export function sampleLogo(img: HTMLImageElement, w: number): { w: number; h: number; cells: Cell[] } {
  let h = Math.round((w * img.naturalHeight) / img.naturalWidth)
  let canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  let ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0, w, h)
  let data = ctx.getImageData(0, 0, w, h).data
  let cells: Cell[] = []
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let i = (y * w + x) * 4
      if (data[i + 3] >= 120) cells.push({ x, y, role: birdRole(data[i], data[i + 1], data[i + 2]), group: 0 })
    }
  }
  return { w, h, cells }
}

/**
 * How a scene's shape moves in 3D: `sway` turns it back and forth around its
 * vertical axis (radians), `spin` turns it continuously (radians a second),
 * and `holdOnTouch` eases it to face you while the pointer is over it.
 */
export interface Motion {
  sway?: number
  spin?: number
  holdOnTouch?: boolean
  /** a fixed lean toward you around the horizontal axis, radians */
  tilt?: number
  /** radians a second the ring cells orbit at */
  orbit?: number
}

/** What a shape does unless MOTION says otherwise: sway, and face you when touched. */
export const SWAY: Motion = { sway: 0.22, holdOnTouch: true }

/** Each shape's own motion, set as the sections get their redesigns. */
export const MOTION: Record<string, Motion> = {
  // the bird in the middle sways; the four stages orbit it once every 24s
  pipeline: { sway: 0.6, tilt: 0.55, orbit: (2 * Math.PI) / 24 },
  // the lock turns on its own, leans so you see its top, and holds still
  // facing you while you touch it
  lock: { spin: 0.35, tilt: 0.26, holdOnTouch: true },
  // the road stays put: you're driving down it
  road: {},
  // the editor's window swings gently, like a screen on a desk
  window: { sway: 0.32, tilt: 0.18, holdOnTouch: true },
  // the film strip and the colour wheel turn like the lock
  film: { spin: 0.35, tilt: 0.26, holdOnTouch: true },
  wheel: { spin: 0.35, tilt: 0.26, holdOnTouch: true },
}

/**
 * Each section's world, by its shape: how its ambient pixels move.
 * flock drifts across in formation, rise floats up (dust, embers), orbit
 * circles the middle, fall rains down like a scrolling log, motes drift out
 * and get pulled back (nothing leaves), rush streams out to the sides.
 */
export type Ambient = 'flock' | 'rise' | 'orbit' | 'fall' | 'motes' | 'rush'

export const AMBIENT: Record<string, Ambient> = {
  bird: 'flock',
  pipeline: 'orbit',
  window: 'motes',
  wheel: 'rise',
  film: 'rush',
  terminal: 'fall',
  lock: 'motes',
  road: 'rush',
  heart: 'rise',
}

/** The engine ring's radius, as a share of the shape: wide enough to clear the panel. */
export const RING = 0.62

/** Gives a flat shape thickness: its face in front, its border repeated back as walls. */
export function extrude(face: Cell[], depth: number, step = 2): Cell[] {
  let cells: Cell[] = face.map((c) => ({ ...c, z: depth / 2 }))
  for (let z = -depth / 2; z < depth / 2; z += step) for (let c of edge(face)) cells.push({ ...c, z })
  return cells
}

/** The cells on a shape's own border: the ones with an empty neighbor. */
function edge(cells: Cell[]): Cell[] {
  let filled = new Set(cells.map((c) => `${c.x},${c.y}`))
  return cells.filter((c) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !filled.has(`${c.x + dx},${c.y + dy}`)))
}

/** The one-cell ring around a shape: every empty cell touching it, diagonals included. */
export function outline(cells: { x: number; y: number }[]): { x: number; y: number }[] {
  let key = (x: number, y: number) => `${x},${y}`
  let filled = new Set(cells.map((c) => key(c.x, c.y)))
  let ring = new Map<string, { x: number; y: number }>()
  for (let c of cells) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        let k = key(c.x + dx, c.y + dy)
        if (!filled.has(k)) ring.set(k, { x: c.x + dx, y: c.y + dy })
      }
    }
  }
  return [...ring.values()]
}

/** Cells of the shape called `name`, fitted to a `size`-cell square. */
export function buildShape(name: string, size: number, logo: HTMLImageElement | null): Cell[] {
  switch (name) {
    case 'bird': {
      if (!logo) return []
      let s = sampleLogo(logo, Math.round(size * 0.68))
      let ox = Math.round((size - s.w) / 2)
      let oy = Math.round((size - s.h) / 2)
      return s.cells.map((c) => ({ ...c, x: c.x + ox, y: c.y + oy }))
    }
    case 'pipeline': {
      // The engine: a solid pixel mockingbird in the middle, and see → cut →
      // draw → grade on a ring around it, joined by a dotted orbit.
      let mid = size / 2
      let b = logo ? sampleLogo(logo, Math.round(size * 0.4)) : null
      let bird = b
        ? extrude(b.cells.map((c) => ({ ...c, x: c.x + Math.round(mid - b.w / 2), y: c.y + Math.round(mid - b.h / 2) })), 4)
        : []
      let radius = size * RING
      let span = Math.round(size * 0.2)
      let stages: [string, Role][] = [
        [ICON.eye, 'teal'],
        [ICON.scissors, 'sky'],
        [ICON.magic, 'mauve'],
        [ICON.eyedropper, 'peach'],
      ]
      let icons = stages.flatMap(([code, role], i) =>
        rasterize(span, [{ role, group: i + 1, draw: (ctx, s) => glyph(ctx, code, s / 2, s / 2, s * 0.9) }]).map((c) => ({
          ...c,
          x: c.x + mid - span / 2,
          y: c.y + mid - span / 2,
          ring: { radius, angle: (i * Math.PI) / 2 },
        })),
      )
      let path: Cell[] = Array.from({ length: 96 }, (_, i) => ({
        x: mid,
        y: mid,
        role: 'mid',
        group: 0,
        ring: { radius, angle: (i * 2 * Math.PI) / 96 },
      }))
      return [...bird, ...icons, ...path]
    }
    case 'terminal':
      return rasterize(size, [icon(ICON.terminal, 'green')])
    case 'film':
      return extrude(rasterize(size, [icon(ICON.film, 'sky', 0.98)]), Math.max(4, Math.round(size * 0.08)))
    case 'wheel': {
      // A colour wheel like a grade's: six hues round a ring, and the
      // balance point in the middle.
      let hues: Role[] = ['red', 'peach', 'yellow', 'green', 'sky', 'mauve']
      let face = rasterize(size, [
        ...hues.map((role, i): Layer => ({
          role,
          draw: (ctx, s) => {
            let a = (i * Math.PI) / 3 - Math.PI / 2
            ctx.beginPath()
            ctx.arc(s / 2, s / 2, s * 0.44, a + 0.04, a + Math.PI / 3 - 0.04)
            ctx.arc(s / 2, s / 2, s * 0.26, a + Math.PI / 3 - 0.06, a + 0.06, true)
            ctx.fill()
          },
        })),
        { role: 'lavender', draw: (ctx, s) => (ctx.beginPath(), ctx.arc(s / 2, s / 2, s * 0.08, 0, Math.PI * 2), ctx.fill()) },
      ])
      return extrude(face, Math.max(4, Math.round(size * 0.08)))
    }
    case 'window': {
      // The editor: a window with three lights, the project list down the
      // left, the video with a play button, and clips along the timeline.
      let face = rasterize(size, [
        {
          role: 'lavender',
          draw: (ctx, s) => {
            ctx.lineWidth = Math.max(2, Math.round(s * 0.03))
            ctx.beginPath()
            ctx.roundRect(s * 0.06, s * 0.17, s * 0.88, s * 0.66, s * 0.03)
            ctx.stroke()
            ctx.fillRect(s * 0.06, s * 0.17, s * 0.88, s * 0.07)
            // the list's edge
            ctx.fillRect(s * 0.27, s * 0.24, Math.max(1, s * 0.012), s * 0.59)
          },
        },
        { role: 'red', draw: (ctx, s) => (ctx.beginPath(), ctx.arc(s * 0.11, s * 0.205, s * 0.016, 0, Math.PI * 2), ctx.fill()) },
        { role: 'yellow', draw: (ctx, s) => (ctx.beginPath(), ctx.arc(s * 0.155, s * 0.205, s * 0.016, 0, Math.PI * 2), ctx.fill()) },
        { role: 'green', draw: (ctx, s) => (ctx.beginPath(), ctx.arc(s * 0.2, s * 0.205, s * 0.016, 0, Math.PI * 2), ctx.fill()) },
        {
          role: 'mid',
          draw: (ctx, s) => {
            for (let i = 0; i < 5; i++) ctx.fillRect(s * 0.1, s * (0.3 + i * 0.07), s * (i % 2 ? 0.1 : 0.13), s * 0.025)
          },
        },
        {
          role: 'sky',
          draw: (ctx, s) => {
            ctx.beginPath()
            ctx.roundRect(s * 0.33, s * 0.29, s * 0.55, s * 0.3, s * 0.02)
            ctx.fill()
            // the play button, cut out of the video
            ctx.globalCompositeOperation = 'destination-out'
            ctx.beginPath()
            ctx.moveTo(s * 0.575, s * 0.37)
            ctx.lineTo(s * 0.575, s * 0.51)
            ctx.lineTo(s * 0.67, s * 0.44)
            ctx.fill()
            ctx.globalCompositeOperation = 'source-over'
          },
        },
        {
          role: 'peach',
          draw: (ctx, s) => {
            for (let [x, w] of [[0.33, 0.16], [0.51, 0.22], [0.75, 0.13]]) ctx.fillRect(s * x, s * 0.66, s * w, s * 0.05)
          },
        },
        { role: 'mauve', draw: (ctx, s) => ctx.fillRect(s * 0.42, s * 0.735, s * 0.3, s * 0.035) },
      ])
      return extrude(face, Math.max(4, Math.round(size * 0.06)))
    }
    case 'lock': {
      // A padlock: a riveted body with a keyhole shaped like the bird, and a
      // shackle (group 1, so it can lift) with a peach highlight down one side.
      let shackle = (ctx: CanvasRenderingContext2D, s: number, r: number) => {
        ctx.beginPath()
        ctx.moveTo(s * 0.5 - r, s * 0.5)
        ctx.arc(s * 0.5, s * 0.3, r, Math.PI, 0)
        ctx.lineTo(s * 0.5 + r, s * 0.5)
      }
      let face = rasterize(size, [
        {
          role: 'yellow',
          group: 1,
          draw: (ctx, s) => {
            ctx.lineWidth = s * 0.075
            shackle(ctx, s, s * 0.22)
            ctx.stroke()
          },
        },
        {
          role: 'peach',
          group: 1,
          draw: (ctx, s) => {
            ctx.lineWidth = s * 0.018
            ctx.beginPath()
            ctx.moveTo(s * 0.25, s * 0.5)
            ctx.arc(s * 0.5, s * 0.3, s * 0.25, Math.PI, Math.PI * 1.45)
            ctx.stroke()
          },
        },
        {
          role: 'yellow',
          draw: (ctx, s) => {
            ctx.beginPath()
            ctx.roundRect(s * 0.16, s * 0.46, s * 0.68, s * 0.44, s * 0.06)
            ctx.fill()
            // the keyhole: the bird cut out of the body, or a classic one
            ctx.globalCompositeOperation = 'destination-out'
            let k = s * 0.17
            if (logo) ctx.drawImage(logo, s * 0.5 - k / 2, s * 0.68 - k / 2, k, (k * logo.naturalHeight) / logo.naturalWidth)
            else {
              ctx.beginPath()
              ctx.arc(s * 0.5, s * 0.64, s * 0.04, 0, Math.PI * 2)
              ctx.rect(s * 0.485, s * 0.64, s * 0.03, s * 0.12)
              ctx.fill()
            }
            ctx.globalCompositeOperation = 'source-over'
          },
        },
        {
          role: 'peach',
          draw: (ctx, s) => {
            for (let [x, y] of [[0.22, 0.52], [0.78, 0.52], [0.22, 0.84], [0.78, 0.84]]) ctx.fillRect(s * (x - 0.015), s * (y - 0.015), s * 0.03, s * 0.03)
          },
        },
      ])
      return extrude(face, Math.max(4, Math.round(size * 0.08)))
    }
    case 'road': {
      // A road running to a vanishing point 40% down: blue lane edges, yellow
      // center dashes (group 1, they move toward you), green fields that thin
      // into the distance in 4 steps, and a band of light on the horizon.
      let cells: Cell[] = []
      let horizon = Math.round(size * 0.4)
      for (let y = horizon; y < size; y++) {
        let q = (y - horizon) / (size - horizon)
        let half = q * size * 0.42
        let line = Math.max(0.6, q * size * 0.025)
        let fade = Math.min(3, Math.floor((1 - q) * 4))
        for (let x = 0; x < size; x++) {
          let d = Math.abs(x + 0.5 - size / 2)
          // the horizon and fields thin out toward the sides, so the world has no hard edge
          let edge = Math.min(1, (size / 2 - d) / (size * 0.12))
          if (y < horizon + 2) {
            if (Math.random() < edge) cells.push({ x, y, role: 'sky', group: 0 })
          }
          else if (Math.abs(d - half) < line) cells.push({ x, y, role: 'blue', group: 0, fade })
          else if (d < line * 0.7) cells.push({ x, y, role: 'yellow', group: 1, fade })
          else if (d > half + line && Math.random() < (0.06 + 0.5 * q) * edge)
            cells.push({ x, y, role: 'green', group: 0, fade })
        }
      }
      return cells
    }
    case 'heart': {
      // The classic heart curve, (x² + y² − 1)³ ≤ x²y³, shaded as if lit from
      // the upper left: a glossy highlight on the left lobe, the lower right
      // falling into shadow.
      let cells: Cell[] = []
      let k = size * 0.42
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          let hx = (x + 0.5 - size / 2) / k
          let hy = (size * 0.555 - y - 0.5) / k
          if ((hx * hx + hy * hy - 1) ** 3 > hx * hx * hy ** 3) continue
          // shading bands curve round the light, so the surface reads as round
          let gloss = Math.hypot((hx + 0.6) * 0.8, (hy - 0.65) * 1.5) < 0.16
          let dark = Math.hypot(hx + 0.5, hy - 0.6)
          cells.push({ x, y, role: gloss ? 'crest' : 'red', group: 0, fade: dark > 1.55 ? 2 : dark > 1.2 ? 1 : undefined })
        }
      }
      return cells
    }
    default:
      return []
  }
}
