import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { untilTwinkle } from './ground.ts'

describe('a twinkling dot', () => {
  it('says when it next changes, and not before', () => {
    let lit = (t: number, rate: number, phase: number) => Math.sin(t * rate + phase) > -0.3
    for (let [rate, phase] of [[0.2, 0], [0.7, 0.4], [1.3, 0.72]]) {
      for (let t = 0; t < 60; t += 0.37) {
        let wait = untilTwinkle(t, rate, phase)
        assert.ok(wait > 0)
        assert.equal(lit(t + wait - 0.001, rate, phase), lit(t, rate, phase))
        assert.notEqual(lit(t + wait + 0.001, rate, phase), lit(t, rate, phase))
      }
    }
  })
})
