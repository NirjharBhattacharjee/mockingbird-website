// The arithmetic of the dock, the home page's own timeline. The page is the
// film: where you've scrolled to is where the playhead is, and the film is as
// long as it takes to look at it all.

/** How fast the page plays: you can skim what it says, and a screen takes at least this long, s. */
const WORDS_A_SECOND = 10
const A_SCREEN = 6

/**
 * How much of the page you see at once, px, between the nav and the dock. A
 * window with no height (a hidden one, or a robot's) counts as a low one:
 * screen by screen, it would never get to the end of the page.
 */
export const seen = (px: number) => Math.max(100, px)

/** How long a part of the page is on for: `text` is what it says, and `screens` how many screens tall it is. */
export const playingTime = (text: string, screens: number) =>
  Math.max((text.match(/\S+/g)?.length ?? 0) / WORDS_A_SECOND, screens * A_SCREEN)

/**
 * How far you've scrolled when each section starts: once its heading is past the
 * middle of the screen. That's before the section is at its place under the nav
 * (`tops`), by half of the `screen` you see. Never by more than half of the
 * section before it, though: the one you've gone to is the one you're in.
 */
export const starts = (tops: number[], screen: number) => tops.map((top, i) => (i ? top - Math.min(screen, top - tops[i - 1]) / 2 : 0))

export interface Clip {
  /** px you've scrolled when its section starts */
  from: number
  to: number
  /** when it starts as the page plays, and how long it's on for, s */
  at: number
  lasts: number
}

/**
 * The page cut into clips, one per section. `starts` is how far you've scrolled
 * when each section starts, `end` how far the page scrolls, and `lasts` how long
 * a section plays when it's so many px long. They follow on from each other: the
 * first starts with the page, and the last runs to its end.
 */
export function cut(starts: number[], end: number, lasts: (section: number, px: number) => number): Clip[] {
  let from = starts.map((start, i) => (i ? Math.min(end, Math.max(0, start)) : 0))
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

/** The share of a screen you still see after a step through something taller than it. */
const OVERLAP = 0.15

/** Something to look at in one piece, such as a paragraph or a picture: how far to scroll to its top, and its bottom. */
export type Block = [from: number, to: number]

/**
 * Everywhere the up and down arrow keys stop: at each of `cuts`, and often
 * enough in between that you see every block, and each in one piece if it fits.
 * `screen` is how much of the page you see at once. Where something stands still
 * while the page goes by, it says where to stop itself (`still`), and there's
 * nothing else to stop at before one or after it.
 */
export function stops(cuts: number[], still: number[], blocks: Block[], end: number, screen: number): number[] {
  let places = [...new Set([...cuts, ...still, end])].filter((y) => y <= end).sort((a, b) => a - b)
  return places.flatMap((from, i) => {
    let to = places[i + 1] ?? from
    let on = [from]
    if (still.includes(from) || still.includes(to)) return on
    let here = blocks.filter((block) => block[0] < to && block[1] > from)
    for (let y = from; ; on.push(y)) {
      let below = here.filter((block) => block[1] > y + screen + 1)
      if (!below.length) return on
      // on to the first that's cut off, or through the one that never fits
      y = Math.min(...below.map(([top, bottom]) => (bottom - top <= screen ? top : Math.max(top, y + screen * (1 - OVERLAP)))))
      if (y >= to) return on
    }
  })
}

/** Where an arrow key takes you from `y`: to the next stop (1) or the one before (-1). Nothing when you're there already. */
export function nextStop(stops: number[], y: number, way: 1 | -1): number | undefined {
  // browsers round where you've scrolled to
  return way > 0 ? stops.find((stop) => stop > y + 1) : stops.findLast((stop) => stop < y - 1)
}
