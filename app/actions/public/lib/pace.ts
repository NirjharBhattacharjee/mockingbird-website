// How often the background is drawn. Each frame paints the whole window, and some
// screens ask for 120 a second. 60 is as smooth as its pixels get, and half of
// that is plenty while they only drift.

/** ms between two frames, at least: a little under 1/60 s and 1/30 s, so it never waits for one refresh too many */
const QUICK = 10
const CALM = 30
/** ms it stays quick after something moved. By then the waves are flat. */
const AFTER = 1500
/** how late frames may come, 1 being on time, and how many of them in a row are too many */
const LATE = 1.3
const TOO_MANY = 90

export type Pace = ReturnType<typeof createPace>

export function createPace() {
  let until = -Infinity
  let last = -Infinity
  let late = 1
  let slow = 0

  return {
    /** Something moved: it's quick for a while. */
    stir(now: number) {
      until = now + AFTER
    },
    /** Whether to draw the frame the screen asks for at `at`. `quick` is for what goes on by itself. */
    due(at: number, quick = false): boolean {
      let fast = quick || at < until
      let gap = at - last
      if (gap < (fast ? QUICK : CALM)) return false
      last = at
      // no more than three: the gap after a hidden tab comes back is no slow frame
      late += (Math.min(gap / (1000 / (fast ? 60 : 30)), 3) - late) * 0.05
      slow = late > LATE ? slow + 1 : 0
      return true
    },
    /** Whether frames have been late for too long. It says so once, and counts again from there. */
    struggles(): boolean {
      if (slow <= TOO_MANY) return false
      slow = 0
      return true
    },
  }
}

/** How far something gets in `dt` ms that goes `share` of the way left every 1/60 s. */
export const ease = (share: number, dt: number) => 1 - (1 - share) ** ((dt * 60) / 1000)
