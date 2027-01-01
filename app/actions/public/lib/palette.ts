// Reads the active Catppuccin flavor from CSS custom properties and derives
// the ramp the pixel canvas draws with: dim → mid → lit → crest.

import { COLOURS } from './shapes/valley.ts'

export type RGB = [number, number, number]

/** Colors a shape's cells can take. `shot0` and on are the valley's own, the same in every flavour (shapes/valley.ts). */
export type Role = 'sky' | 'teal' | 'tealDeep' | 'blue' | 'mauve' | 'lavender' | 'peach' | 'green' | 'yellow' | 'red' | 'rosewater' | 'coffee' | 'mid' | 'crest' | `shot${number}`

export interface Palette extends Record<Role, RGB> {
  light: boolean
  bg: RGB
  text: RGB
  dim: RGB
  lit: RGB
  crest: RGB
}

export function hex(value: string): RGB {
  let h = value.replace('#', '').trim()
  return [0, 2, 4].map((i) => Number.parseInt(h.slice(i, i + 2), 16)) as RGB
}

export function mix(a: RGB, b: RGB, t: number): RGB {
  // written out: it runs for every pixel of a flight
  return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)]
}

export function rgb([r, g, b]: RGB): string {
  return `rgb(${r} ${g} ${b})`
}

/** The wordmark's four bands, top to bottom, tinted with `accent`. */
export function bands(p: Palette, accent: RGB): [RGB, RGB, RGB, RGB] {
  let crest = mix(accent, p.light ? p.text : [255, 255, 255], p.light ? 0.45 : 0.62)
  return [crest, mix(crest, accent, 0.5), accent, mix(accent, p.bg, 0.42)]
}

const SHOT = Object.fromEntries(COLOURS.map((colour, i) => [`shot${i}`, colour]))

/** How much milk is in each flavour's coffee. */
const MILK: Record<string, number> = { mocha: 0, macchiato: 0.25, frappe: 0.5, latte: 0.3 }

export function readPalette(): Palette {
  let styles = getComputedStyle(document.documentElement)
  let get = (name: string) => hex(styles.getPropertyValue(name))
  let bg = get('--crust')
  let sky = get('--sky')
  let teal = get('--teal')
  let text = get('--text')
  let light = bg[0] + bg[1] + bg[2] > 384
  let peach = get('--peach')
  let rosewater = get('--rosewater')
  let coffee = mix(mix(peach, light ? text : bg, light ? 0.5 : 0.35), rosewater, MILK[document.documentElement.dataset.flavor ?? 'mocha'] ?? 0)
  return {
    ...SHOT,
    light,
    bg,
    text,
    dim: mix(sky, bg, light ? 0.8 : 0.78),
    mid: mix(sky, bg, 0.55),
    lit: sky,
    crest: mix(sky, light ? text : [255, 255, 255], light ? 0.45 : 0.62),
    sky,
    teal,
    tealDeep: mix(teal, bg, 0.28),
    blue: get('--blue'),
    mauve: get('--mauve'),
    lavender: get('--lavender'),
    peach,
    rosewater,
    coffee,
    green: get('--green'),
    yellow: get('--yellow'),
    red: get('--red'),
  }
}
