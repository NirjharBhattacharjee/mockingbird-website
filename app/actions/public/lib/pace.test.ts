import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { createPace, ease } from './pace.ts'

/** How many frames are drawn in `seconds`, from `from` ms on, on a screen that asks for `hz` of them a second. */
function drawn(pace: ReturnType<typeof createPace>, hz: number, seconds: number, from = 0, quick = false) {
  let count = 0
  for (let i = 0; i < hz * seconds; i++) if (pace.due(from + (i * 1000) / hz, quick)) count++
  return count / seconds
}

describe('how often the background is drawn', () => {
  it('is 30 times a second while nothing moves, whatever the screen asks for', () => {
    for (let hz of [60, 120]) assert.equal(drawn(createPace(), hz, 10), 30)
  })

  it('is 60 times a second while something does, and never 120', () => {
    for (let hz of [60, 120]) assert.equal(drawn(createPace(), hz, 10, 0, true), 60)
  })

  it('is quick for a second and a half after something moved', () => {
    let pace = createPace()
    pace.stir(0)
    assert.equal(drawn(pace, 60, 1), 60)
    assert.equal(drawn(pace, 60, 2, 2000), 30)
  })

  it('notices a computer that can’t keep up, and not a slow second', () => {
    let pace = createPace()
    drawn(pace, 30, 2, 0, true)
    assert.equal(pace.struggles(), false)
    drawn(pace, 30, 4, 2000, true)
    assert.equal(pace.struggles(), true)
    assert.equal(pace.struggles(), false)
  })

  it('doesn’t take a calm page, or a tab that was hidden, for a slow computer', () => {
    let pace = createPace()
    drawn(pace, 60, 10)
    drawn(pace, 60, 10, 600_000)
    assert.equal(pace.struggles(), false)
  })
})

describe('easing', () => {
  it('gets as far in one frame as in the two it stands for', () => {
    let left = (1 - ease(0.08, 1000 / 60)) ** 2
    assert.ok(Math.abs(1 - ease(0.08, 1000 / 30) - left) < 1e-9)
  })
})
