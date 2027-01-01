// What the shapes are made with: a drawing on a tiny canvas becomes cells, one
// for each canvas pixel, and a flat face gets thickness.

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
  /** lies on the front of the shape: drawn over everything else */
  top?: boolean
  /** on a ring around the middle: it orbits there, always facing you */
  ring?: { radius: number; angle: number }
}

export const FONT = '"JetBrains Mono Nerd", "JetBrains Mono Nerd Icons"'

type Draw = (ctx: CanvasRenderingContext2D, size: number) => void
export interface Layer {
  role: Role
  group?: number
  draw: Draw
}

export function rasterize(size: number, layers: Layer[]): Cell[] {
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
export function glyph(ctx: CanvasRenderingContext2D, text: string, cx: number, cy: number, box: number, weight = 400) {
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

/** What a shape's small life goes by. */
export interface Life {
  /** ms on the clock */
  now: number
  /** ms since it was last pressed, Infinity if it never was */
  pressed: number
  /** where the pointer is from the shape's middle, -1 to 1 each way */
  look: { x: number; y: number }
}

/** Nothing going on: how a shape sits with reduced motion. */
export const AT_REST: Life = { now: 0, pressed: Infinity, look: { x: 0, y: 0 } }

/** What one part of a shape (the cells of one group) is doing. Lengths are shares of the shape's size. */
export interface Part {
  dx?: number
  dy?: number
  role?: Role
  /** flattened toward the height `at`, down to `by` of its own */
  squash?: { at: number; by: number }
  /** only what's left of this shows */
  until?: number
}

/** A shape in a file of its own (shapes/). */
export interface Shape {
  build(size: number): Cell[]
  /** What its parts are doing, by group. */
  pose(life: Life): Part[]
}

/** A face with thickness, and details lying on its front. */
export function solidShape(size: number, face: Layer[], details: Layer[] = []): Cell[] {
  let depth = Math.max(4, Math.round(size * 0.08))
  return [...extrude(rasterize(size, face), depth), ...rasterize(size, details).map((c) => ({ ...c, z: depth / 2 + 2, top: true }))]
}

/** 0 to 1 and back to 0 while `t` goes from 0 to 1, and 0 outside that. */
export const hop = (t: number) => (t > 0 && t < 1 ? Math.sin(Math.PI * t) : 0)
