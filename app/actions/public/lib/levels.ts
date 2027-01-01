// How loud a film is at a time, low notes to high, from the file that
// scripts/levels.ts made from its sound: how many bands, how many steps a
// second, then a byte for each band of each step.

/** How much of the full height a level falls back in a second. */
const FALL = 1.5

/** Whether the film went over a cut between two frames: the next clip's first picture is on the screen. A jump through the film is no cut. */
export function crossed(cuts: number[], from: number, to: number): boolean {
  return to > from && to - from < 0.25 && cuts.some((cut) => cut > from && cut <= to)
}

export interface Levels {
  /** How loud it is `seconds` in, 0 to 1. `note` goes from 0, the lowest band, to 1, the highest. */
  at(seconds: number, note: number): number
}

export function readLevels(file: Uint8Array): Levels {
  let [bands, steps] = file
  let count = Math.floor((file.length - 2) / bands)
  if (!bands || !steps || !count) throw new Error('Not a film’s levels')
  // up at once, and back down softly
  let soft = new Float32Array(count * bands)
  for (let i = 0; i < soft.length; i++) soft[i] = Math.max(file[2 + i] / 255, i < bands ? 0 : soft[i - bands] - FALL / steps)

  return {
    at(seconds, note) {
      let step = seconds * steps
      if (!(step >= 0) || step >= count) return 0
      let a = Math.floor(step)
      let b = Math.min(a + 1, count - 1)
      let band = Math.min(1, Math.max(0, note)) * (bands - 1)
      let low = Math.floor(band)
      let high = Math.min(low + 1, bands - 1)
      let t = step - a
      // an S between two bands, so each one has a top of its own
      let n = band - low
      n = n * n * (3 - 2 * n)
      let one = (i: number) => soft[a * bands + i] * (1 - t) + soft[b * bands + i] * t
      return one(low) * (1 - n) + one(high) * n
    },
  }
}
