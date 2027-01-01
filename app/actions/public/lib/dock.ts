// The arithmetic of the dock, the home page's own timeline. The page is the
// film: where you've scrolled to is where the playhead is, and the film is as
// long as its words take to read.

/** A comfortable pace for reading on a screen. */
const WORDS_A_MINUTE = 240

/** How long `text` takes to read, in seconds. */
export const readingTime = (text: string) => ((text.match(/\S+/g)?.length ?? 0) / WORDS_A_MINUTE) * 60

export interface Clip {
  /** px you've scrolled when its section starts */
  from: number
  to: number
}

/**
 * The page cut into clips, one per section. `tops` is how far to scroll to bring
 * each section to its place under the nav, and `end` how far the page scrolls.
 * They follow on from each other: the first starts with the page, and the last
 * runs to its end.
 */
export function cut(tops: number[], end: number): Clip[] {
  let from = tops.map((top, i) => (i ? Math.min(end, Math.max(0, top)) : 0))
  return from.map((start, i) => ({ from: start, to: from[i + 1] ?? end }))
}

/** Which clip is under the playhead. Browsers round where you've scrolled to, so a px early counts. */
export const clipAt = (clips: Clip[], y: number) => Math.max(0, clips.findLastIndex((clip) => clip.from <= y + 1))

/** How far along the page is, 0 to 1. A phone lets you pull it past both its ends. */
export const along = (y: number, end: number) => (end > 0 ? Math.min(1, Math.max(0, y / end)) : 0)

/**
 * Where an arrow key takes you from `y`: to the next cut (1) or the one before
 * (-1), as in the editor. Past the last cut is the end of the page. Nothing
 * when you're there already.
 */
export function nextCut(clips: Clip[], end: number, y: number, way: 1 | -1): number | undefined {
  // browsers round where you've scrolled to
  let cuts = [...clips.map((clip) => clip.from), end]
  return way > 0 ? cuts.find((cut) => cut > y + 1) : cuts.findLast((cut) => cut < y - 1)
}
