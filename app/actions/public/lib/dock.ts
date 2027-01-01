// The arithmetic of the dock, the home page's own timeline. The page is the
// film: where you've scrolled to is where the playhead is, and the film is as
// long as it takes to look at it all.

/** How fast the page plays: you can skim what it says, and a screen takes at least this long, s. */
const WORDS_A_SECOND = 10
const A_SCREEN = 6

/** How long a part of the page is on for: `text` is what it says, and `screens` how many screens tall it is. */
export const playingTime = (text: string, screens: number) =>
  Math.max((text.match(/\S+/g)?.length ?? 0) / WORDS_A_SECOND, screens * A_SCREEN)

export interface Clip {
  /** px you've scrolled when its section starts */
  from: number
  to: number
  /** when it starts as the page plays, and how long it's on for, s */
  at: number
  lasts: number
}

/**
 * The page cut into clips, one per section. `tops` is how far to scroll to bring
 * each section to its place under the nav, `end` how far the page scrolls, and
 * `lasts` how long a section plays when it's so many px long. They follow on
 * from each other: the first starts with the page, and the last runs to its end.
 */
export function cut(tops: number[], end: number, lasts: (section: number, px: number) => number): Clip[] {
  let from = tops.map((top, i) => (i ? Math.min(end, Math.max(0, top)) : 0))
  let at = 0
  return from.map((start, i) => {
    let to = from[i + 1] ?? end
    let clip = { from: start, to, at, lasts: to > start ? lasts(i, to - start) : 0 }
    at += clip.lasts
    return clip
  })
}

/** How long the whole page plays, s. */
export const length = (clips: Clip[]) => clips.reduce((sum, clip) => sum + clip.lasts, 0)

/** What the time is when you've scrolled to `y`, s, and where the page is at a time. */
export function timeAt(clips: Clip[], y: number): number {
  let { from, to, at, lasts } = clips[clipAt(clips, y)]
  return at + along(y - from, to - from) * lasts
}
export function placeAt(clips: Clip[], time: number): number {
  let { from, to, at, lasts } = clips.findLast((clip) => clip.at <= time && clip.lasts > 0) ?? clips[0]
  return from + along(time - at, lasts) * (to - from)
}

/** Which clip is under the playhead. Browsers round where you've scrolled to, so a px early counts. */
export const clipAt = (clips: Clip[], y: number) => Math.max(0, clips.findLastIndex((clip) => clip.from <= y + 1))

/** How far along the page is, 0 to 1. A phone lets you pull it past both its ends. */
export const along = (y: number, end: number) => (end > 0 ? Math.min(1, Math.max(0, y / end)) : 0)

/** The share of a screen that's only the space between two sections. */
const SPACE = 0.15

/**
 * Everywhere the up and down arrow keys stop: at each cut, and often enough in
 * between that you see all of it. `screen` is how much of the page you see at
 * once. A section that knows better marks its own places (`marks`), and there's
 * nothing else to stop at before one or after it.
 */
export function stops(clips: Clip[], marks: number[], end: number, screen: number): number[] {
  let places = [...new Set([...clips.map((clip) => clip.from), ...marks, end])].filter((y) => y <= end).sort((a, b) => a - b)
  return places.flatMap((from, i) => {
    let to = places[i + 1] ?? from
    let gap = to - from
    let steps = marks.includes(from) || marks.includes(to) ? 1 : Math.max(1, Math.ceil(gap / screen - SPACE))
    return Array.from({ length: steps }, (_, step) => from + (gap * step) / steps)
  })
}

/** Where an arrow key takes you from `y`: to the next stop (1) or the one before (-1). Nothing when you're there already. */
export function nextStop(stops: number[], y: number, way: 1 | -1): number | undefined {
  // browsers round where you've scrolled to
  return way > 0 ? stops.find((stop) => stop > y + 1) : stops.findLast((stop) => stop < y - 1)
}
