// The level meter along the bottom of the background. In the hero it idles on
// two slow waves. While a film or a sound plays, anywhere on the page, it plays
// along with its own sound: low notes in the middle, high ones at the edges. The
// levels were worked out beforehand (levels.ts), so the sound itself is never
// touched, and a muted film moves it just the same.

import { prefersReducedMotion } from './events.ts'
import { type Levels, crossed, readLevels } from './levels.ts'

/** What someone may lay along the bottom edge, px: the film's meter rises from behind it. */
const EDGE = 44
/** How much of the screen's height the loudest note takes. */
const TALL = 0.27

const known = new Map<string, Promise<Levels>>()

/** The levels of a film or a sound: beside its file, unless it says where. */
function levelsFor({ currentSrc, dataset }: HTMLMediaElement): Promise<Levels> {
  let url = dataset.levels ?? currentSrc.replace(/\.((av1|h264)\.mp4|m4a)/, '.levels')
  let found = known.get(url)
  if (!found) {
    found = fetch(url).then(async (response) => {
      if (!response.ok) throw new Error(`${url} answers ${response.status}`)
      return readLevels(new Uint8Array(await response.arrayBuffer()))
    })
    known.set(url, found)
    // it may be there the next time
    found.catch(() => known.delete(url))
  }
  return found
}

export function createMeter(signal: AbortSignal) {
  let video: HTMLMediaElement | null = null
  let levels: Levels | null = null
  let cuts: number[] = []
  /** where the film was at the last frame, s */
  let was = 0
  /** how much of the meter is the film's, 0 to 1 */
  let on = 0
  let heights = new Float32Array(0)
  let loud = new Float32Array(0)

  document.addEventListener('playing', async ({ target }) => {
    // with reduced motion it stays as it is; and the site's loops are silent
    if (prefersReducedMotion() || !(target instanceof HTMLMediaElement) || !target.matches('[data-film-video], [data-levels], audio')) return
    if (target !== video) levels = null
    video = target
    cuts = target.dataset.cuts?.split(' ').map(Number) ?? []
    was = target.currentTime
    let its = await levelsFor(target).catch(() => null)
    if (video === target) levels = its
  }, { capture: true, signal })

  return {
    /** Whether it's moving, or about to. */
    busy: () => on > 0 || (video !== null && !video.paused && !video.ended),
    /** The film's frame on the page, in the frame where the film cuts to its next clip. */
    cut(): DOMRect | null {
      if (!video || video.paused) return null
      let from = was
      was = video.currentTime
      if (!crossed(cuts, from, was)) return null
      return (video.closest('.live, .film-player') ?? video).getBoundingClientRect()
    },
    /** How high each column is, in cells, and how loud, 0 to 1. `idle` is how much it idles without a film. */
    step(now: number, dt: number, cols: number, rows: number, cell: number, idle: number) {
      if (heights.length !== cols) {
        heights = new Float32Array(cols)
        loud = new Float32Array(cols)
      }
      let playing = levels && video && !video.paused && !video.ended
      // in at once, out slowly
      on += ((playing ? 1 : 0) - on) * (1 - Math.exp(-dt / (playing ? 150 : 600)))
      if (on < 0.01 && !playing) on = 0
      let t = now / 1000
      let time = video?.currentTime ?? 0
      for (let x = 0; x < cols; x++) {
        let arch = Math.sin((Math.PI * (x + 0.5)) / cols) ** 0.6
        // two slow waves, breathing
        let wave = 0.45 + 0.3 * Math.sin(x * 0.11 + t * 0.6) * Math.sin(x * 0.037 - t * 0.35)
        let height = rows * 0.22 * arch * wave * idle
        loud[x] = 0
        if (on && levels) {
          let level = levels.at(time, Math.abs((2 * (x + 0.5)) / cols - 1))
          loud[x] = level * on
          height += (EDGE / cell + rows * TALL * level - height) * on
        }
        heights[x] = height
      }
      return { heights, loud, on }
    },
  }
}
