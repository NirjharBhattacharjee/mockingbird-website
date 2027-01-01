import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { film } from '../../../films.ts'
import { SHOTS, windowAt } from './framing.ts'

describe('the window on the wide film', () => {
  it('has a shot for every cut of the short', () => {
    let starts = SHOTS.map(({ at }) => at)
    for (let cut of film('tears-short').cuts!) assert.ok(starts.some((at) => Math.abs(at - cut) < 0.01), `no window for the cut at ${cut}`)
  })

  it('is a tall window that stays inside the picture', () => {
    for (let time = 0; time <= 25; time += 0.05) {
      let { left, top, width, height } = windowAt(time)
      assert.ok(left >= 0 && top >= 0 && left + width <= 1.0001 && top + height <= 1.0001, `it leaves the picture at ${time}`)
      assert.ok(Math.abs((width * 1920) / (height * 800) - 9 / 16) < 0.001)
    }
  })

  it('jumps at a cut and glides inside a shot', () => {
    assert.ok(Math.abs(windowAt(3.99).left - windowAt(4).left) > 0.05)
    // halfway from the orange figure to the blue one
    let { left, width } = windowAt(21.5 + 0.725)
    assert.ok(Math.abs(left + width / 2 - 0.53) < 0.001)
  })
})
