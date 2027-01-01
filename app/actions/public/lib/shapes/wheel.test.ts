import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { AS_SHOT, CODE, COLOURS, GRADED, LIGHT, STRONG } from './valley.ts'
import { slices } from './wheel.ts'

describe('the colour wheel', () => {
  it('has a colour for every pixel of both pictures', () => {
    assert.equal(AS_SHOT.length, GRADED.length)
    for (let c of AS_SHOT + GRADED) assert.ok(COLOURS[c.charCodeAt(0) - CODE])
    assert.deepEqual([LIGHT.length, STRONG.length], [COLOURS.length, COLOURS.length])
  })

  it('loses its teal as the line goes from as shot to graded', () => {
    let teal = [1, 0.75, 0.5, 0.25, 0].map((at) => {
      let all = slices(at).flat()
      return all.filter((i) => COLOURS[i][2] - COLOURS[i][0] > 30).length / all.length
    })
    teal.reduce((more, less) => (assert.ok(less <= more, `${teal}`), less))
    assert.ok(teal[0] > 0.2 && teal.at(-1)! < 0.03, `${teal}`)
  })
})
