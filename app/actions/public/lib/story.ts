// The real edit the home page tells, as numbers: what its clock says for how
// far you've scrolled, and where everything is then. No page in here, so it can
// be tested. story-canvas.ts draws it and story.tsx runs it.
//
// How far you've scrolled is counted in beats: 1.5 is halfway through the
// second. The clock is the edit's own, in seconds since the request was sent.

import { clock } from './clock.ts'

export interface Clip {
  /** where it lands in the trailer, and for how long, s */
  at: number
  d: number
  /** where it is in the film, s */
  from: number
  /** the still it was picked by, in the order they were looked at */
  still: number
}

export interface StoryData {
  /** how long the film and the trailer are, s */
  film: number
  length: number
  /** the stills it looked at: `count` of them from `from`, one every `every` s of the film */
  batches: { at: number; from: number; every: number; count: number }[]
  /** when each word it heard is said, s */
  words: number[]
  /** the ones spoken in the film, without the song at its end */
  said: [at: number, word: string][]
  clips: Clip[]
  /** how loud the trailer's sounds are, ten times a second, 0 to 99 */
  voice: number[]
  score: number[]
  hit: number[]
  dragon: number[]
  /** the last clip's own sound, before it was fixed */
  end: number[]
  steps: [at: number, text: string][]
}

export const BEATS = 6

/** Where the scroll ends, in beats: the last one stays a little while. */
export const REACH = BEATS - 0.35

/** Where the words of each beat come: a little before it, and sooner for the second, which starts while the film shrinks. */
const STARTS = [0, 0.8, 1.95, 2.95, 3.95, 4.95]

/** The beat whose words show. */
export const beatAt = (p: number) => STARTS.findLastIndex((start) => p >= start)

/** Where the picture stands best, in beats: the arrow keys stop at these. */
export const STOPS = [0.35, 1.36, 1.99, 2.6, 3.9, 4.36, 4.9, 5.5]

/** What the clock says at each of these points. In between it runs evenly. */
const CLOCK: [beat: number, seconds: number][] = [
  [0.1, 0],
  [0.7, 11],
  [0.82, 12.4],
  // it has the words, and looks at the film twice from end to end
  [1.46, 13.5],
  [1.54, 14.7],
  [1.6, 15.2],
  // then thinks, finds the cuts, and looks closer six times
  [1.64, 84.5],
  [1.66, 88],
  [1.695, 89.2],
  [1.73, 90.8],
  [1.765, 91.9],
  [1.8, 93.1],
  [1.835, 94],
  [2, 95],
  [2.05, 171.1],
  [2.4, 295.4],
  [2.95, 306.7],
  [3.1, 328.8],
  [3.6, 363.6],
  [3.95, 400],
  // it watches its draft
  [4, 403.6],
  [4.3, 424],
  // and fixes three things
  [4.45, 427.8],
  [4.8, 477.6],
  [5, 495.5],
  [5.1, 515.4],
]

/** When each batch of stills comes in, and how long the whole batch and one still take, in beats. */
export const LOOKS = [1.46, 1.54, 1.66, 1.695, 1.73, 1.765, 1.8, 1.835]
const SPREAD = 0.05
const FLIGHT = 0.11

/** When it listens from one end of the film to the other, and how long a word takes to come down, in beats. */
export const LISTENS = [0.84, 1.14]
const POUR = 0.0018
const FALL = 0.09

/** A still of the wall: 128 by 56. */
const ASPECT = 128 / 56

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** How far `p` has got from `a` to `b`, 0 to 1. */
export const span = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
export const easeOut = (t: number) => 1 - (1 - t) ** 3

export function clockAt(p: number): number {
  let i = CLOCK.findIndex(([beat]) => beat > p)
  if (i === 0) return CLOCK[0][1]
  if (i < 0) return CLOCK[CLOCK.length - 1][1]
  let [a, from] = CLOCK[i - 1]
  let [b, to] = CLOCK[i]
  return lerp(from, to, (p - a) / (b - a))
}

/** The step the agent is on, in the order it took them. */
export function stepAt(steps: StoryData['steps'], seconds: number): number {
  let i = steps.findIndex(([at]) => at > seconds)
  return (i < 0 ? steps.length : i) - 1
}

export interface Still {
  /** where it is in the film, s */
  at: number
  /** when it sets off from the film for the wall, and lands there, in beats */
  leaves: number
  lands: number
}

/** Every still it looked at, in that order. */
export function stills({ batches }: StoryData): Still[] {
  return batches.flatMap(({ from, every, count }, batch) =>
    Array.from({ length: count }, (_, i) => {
      let leaves = LOOKS[batch] + (i / count) * SPREAD
      return { at: from + i * every, leaves, lands: leaves + FLIGHT }
    }),
  )
}

export interface Word {
  text: string
  /** when it's said, s */
  at: number
  /** the time a sentence starts, written before it */
  time: boolean
  /** when it sets off from the film, and lands in its line, in beats */
  leaves: number
  lands: number
}

/** What's said in the film, sentence by sentence: from when to when, s. A word's time is where it starts. */
export function sayings({ said }: StoryData) {
  let all: { from: number; to: number; text: string }[] = []
  said.forEach(([at, word], i) => {
    if (!i || /[.?!]$/.test(said[i - 1][1])) all.push({ from: at, to: at + 0.5, text: word })
    else Object.assign(all[all.length - 1], { to: at + 0.5, text: `${all[all.length - 1].text} ${word}` })
  })
  return all
}

/** The still that was taken nearest to a moment of the film. */
export function nearest(all: Still[], at: number) {
  return all.reduce((best, still, i) => (Math.abs(still.at - at) < Math.abs(all[best].at - at) ? i : best), 0)
}

/**
 * What it heard, a time and a sentence after another. They come out of the film
 * as it gets to them, and no faster than you can see them go.
 */
export function heard({ film, said }: StoryData): Word[] {
  let words = said.flatMap(([at, text], i) => {
    let starts = !i || /[.?!]$/.test(said[i - 1][1])
    return starts ? [{ text: clock(at), at, time: true }, { text, at, time: false }] : [{ text, at, time: false }]
  })
  let next = 0
  return words.map((word) => {
    let leaves = Math.max(next, lerp(LISTENS[0], LISTENS[1], word.at / film))
    next = leaves + POUR
    return { ...word, leaves, lands: leaves + FALL }
  })
}

/**
 * The biggest type that lets words into a box as one text: how many letters fit
 * in a line, and which line and letter each word starts at. `wide` and `tall`
 * are a letter's size for type 1px high.
 */
export function typeset(words: string[], width: number, height: number, wide: number, tall: number, smallest = 13, largest = 44) {
  for (let size = largest; ; size--) {
    let cols = Math.floor(width / (wide * size))
    let row = 0
    let col = 0
    let places = words.map((word) => {
      if (col && col + word.length > cols) {
        row++
        col = 0
      }
      let place = { row, col }
      col += word.length + 1
      return place
    })
    if ((row + 1) * tall * size <= height || size <= smallest) return { size, rows: row + 1, places }
  }
}

/** How many of the first `n` words are whole sentences: where there's no room for them all, it stops at the end of one. */
export function sentences(words: Word[], n: number) {
  while (n > 0 && n < words.length && !words[n].time) n--
  return n
}

/** The biggest stills that let all `n` into a box, side by side. */
export function wall(n: number, width: number, height: number) {
  for (let cols = 1; ; cols++) {
    let cell = width / cols
    let rows = Math.ceil(n / cols)
    if ((rows * cell) / ASPECT <= height || cell < 4) return { cols, rows, width: cell, height: cell / ASPECT }
  }
}

/**
 * Where the picture is next, on its way to where you've scrolled. Close by it
 * keeps its own pace, so one flick of the wheel plays a beat out; the further
 * behind it is, the more it hurries.
 */
export function chase(p: number, goal: number, seconds: number): number {
  let gap = goal - p
  let far = Math.abs(gap)
  if (far < 0.002) return goal
  let pace = Math.min(far * 7, 0.75 + Math.max(0, far - 0.7) * 3.5)
  return p + Math.sign(gap) * Math.min(far, pace * seconds)
}
