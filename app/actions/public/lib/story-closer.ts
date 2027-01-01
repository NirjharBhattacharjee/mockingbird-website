// The card you get when you point at the edit's picture (story-canvas.ts): that
// moment of the film, bigger, with its time and what's being said.

import { clock } from './clock.ts'
import type { Sprites } from './story-canvas.ts'
import { type Still, type StoryData, nearest, sayings } from './story.ts'

/** What's under the pointer, and where to hang the card. */
export interface Spot {
  /** the moment of the film, s, and how much of it */
  at: number
  d?: number
  /** one of the trailer's clips */
  clip?: number
  /** one of the wall's stills; otherwise it's the nearest */
  still?: number
  /** the middle of what it's about, and its top and bottom, px */
  x: number
  top: number
  bottom: number
}

export interface Ink {
  edge: string
  onEdge: string
  paper: string
  text: string
}

/** A still on its bigger sheet: 20 to a sheet, 5 across. */
const SHEET = { stills: 20, cols: 5, w: 400, h: 175 }
const LINE = 20

export function createCloser(data: StoryData, all: Still[], sprites: Sprites, sheets: string[], redraw: () => void) {
  let said = sayings(data)
  let loaded: (HTMLImageElement | undefined)[] = []

  /** The sheet a still is on, if it's here. Otherwise it's on its way. */
  function sheet(n: number) {
    let img = loaded[n]
    if (!img) {
      img = loaded[n] = new Image()
      img.onload = redraw
      img.src = sheets[n]
    }
    return img.complete && img.naturalWidth ? img : undefined
  }

  function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
    let lines = ['']
    for (let word of text.split(' ')) {
      let line = lines[lines.length - 1]
      let longer = line ? `${line} ${word}` : word
      if (!line || ctx.measureText(longer).width <= width) lines[lines.length - 1] = longer
      else lines.push(word)
    }
    return lines
  }

  /** Draws the card between `top` and `bottom`: under what you point at, or over it where there's no room. */
  return (ctx: CanvasRenderingContext2D, spot: Spot, { width, top, bottom }: { width: number; top: number; bottom: number }, font: string, ink: Ink) => {
    let w = Math.round(Math.min(320, width * 0.66))
    let h = Math.round((w * SHEET.h) / SHEET.w)
    let about = spot.d ?? 0
    let words = said.filter((one) => one.from < spot.at + about + 0.8 && one.to > spot.at - 0.8).map((one) => one.text)
    ctx.font = `400 13px ${font}`
    let lines = words.length ? wrap(ctx, `“${words.join(' ')}”`, w - 20).slice(0, 4) : []
    let under = lines.length ? lines.length * LINE + 14 : 0
    let x = Math.round(Math.min(width - w - 2, Math.max(2, spot.x - w / 2)))
    let y = Math.round(spot.bottom + 12)
    if (y + h + under > bottom - 4) y = Math.round(Math.max(top + 2, spot.top - 12 - h - under))

    ctx.fillStyle = ink.edge
    ctx.fillRect(x - 2, y - 2, w + 4, h + under + 4)
    ctx.fillStyle = ink.paper
    ctx.fillRect(x, y, w, h + under)
    ctx.imageSmoothingEnabled = true
    if (spot.clip !== undefined) {
      let cell = sprites.picks.naturalWidth / 5
      let tall = (cell * 140) / 320
      ctx.drawImage(sprites.picks, (spot.clip % 5) * cell, Math.floor(spot.clip / 5) * tall, cell, tall, x, y, w, h)
    } else {
      let i = spot.still ?? nearest(all, spot.at)
      let on = i % SHEET.stills
      let big = sheet(Math.floor(i / SHEET.stills))
      let small = sprites.wall.naturalWidth / 20
      if (big) ctx.drawImage(big, (on % SHEET.cols) * SHEET.w, Math.floor(on / SHEET.cols) * SHEET.h, SHEET.w, SHEET.h, x, y, w, h)
      else ctx.drawImage(sprites.wall, (i % 20) * small, Math.floor(i / 20) * small * (56 / 128), small, small * (56 / 128), x, y, w, h)
    }

    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.font = `700 13px ${font}`
    let time = spot.clip === undefined ? clock(spot.at) : `From ${clock(spot.at)}`
    let wide = Math.ceil(ctx.measureText(time).width) + 14
    ctx.fillStyle = ink.edge
    ctx.fillRect(x - 2, y - 2, wide, 24)
    ctx.fillStyle = ink.onEdge
    ctx.fillText(time, x + 5, y + 11)
    ctx.font = `400 13px ${font}`
    ctx.fillStyle = ink.text
    lines.forEach((line, i) => ctx.fillText(line, x + 10, y + h + 7 + LINE * (i + 0.5)))
  }
}
