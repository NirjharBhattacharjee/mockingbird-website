// The wordmark's colors and its glitches: now and then, and under your pointer,
// a letter loses half its pixels for a moment or slips sideways.

import { type Palette, bands, mix } from './palette.ts'

export const WORD = 'mockingbird'
/** the wordmark cycles through the bird's own colors, ordered so neighbors blend */
const ACCENTS = ['sky', 'teal', 'blue', 'lavender', 'mauve'] as const
const ACCENT_MS = 2600

const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

/**
 * Each letter's band colors right now. The accent cycles while idle, and
 * each new color passes through the word left to right, like a voice.
 */
export function wordBands(palette: Palette, now: number, still: boolean) {
  if (still) return Array.from(WORD, () => bands(palette, palette.sky))
  let phase = now / ACCENT_MS
  let i = Math.floor(phase)
  let a = palette[ACCENTS[i % ACCENTS.length]]
  let b = palette[ACCENTS[(i + 1) % ACCENTS.length]]
  // the pass takes the last quarter of each cycle: letters start 0.012
  // apart and take 0.125 each, so the last one (0.87) lands by 0.995
  return Array.from(WORD, (_, letter) => bands(palette, mix(a, b, clamp01((phase - i - 0.75 - letter * 0.012) * 8))))
}

interface Glitch {
  until: number
  mode: 'dither' | 'shift'
  dx: number
  row: number
}

export function createGlitches() {
  let glitches = new Map<number, Glitch>()
  let nextAt = 0

  function start(now: number, strong = false) {
    for (let k = 0; k < (strong ? 3 : 1); k++) {
      glitches.set(Math.floor(Math.random() * WORD.length), {
        until: now + 90 + Math.random() * 120,
        mode: Math.random() < 0.5 ? 'dither' : 'shift',
        dx: Math.random() < 0.5 ? -1 : 1,
        row: 3 + Math.floor(Math.random() * 7),
      })
    }
  }

  return {
    start,
    /** Starts one every few seconds, all by itself. */
    idle(now: number) {
      if (now <= nextAt) return
      start(now)
      nextAt = now + 3500 + Math.random() * 4000
    },
    /** Lets go of the letters whose glitch is over. */
    tidy(now: number) {
      for (let [letter, g] of glitches) if (g.until < now) glitches.delete(letter)
    },
    /** How many cells a pixel of a letter has slipped: null if it's gone, undefined if its letter is as it should be. */
    shift(letter: number, x: number, y: number): number | null | undefined {
      let g = glitches.get(letter)
      if (!g) return undefined
      if (g.mode === 'dither') return (x + y) % 2 ? null : 0
      return y >= g.row ? g.dx : 0
    },
  }
}
