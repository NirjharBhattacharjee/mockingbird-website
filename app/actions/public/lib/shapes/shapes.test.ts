import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { AT_REST } from '../shape-kit.ts'
import { SHAPES } from '../shapes.ts'

describe('the shapes that have a life of their own', () => {
  for (let [name, shape] of Object.entries(SHAPES)) {
    it(`${name} stays near its place, whatever it's doing`, () => {
      let parts = shape.pose(AT_REST).length
      for (let now = 0; now < 12_000; now += 37) {
        for (let pressed of [Infinity, now % 2000]) {
          let pose = shape.pose({ now, pressed, look: { x: 1, y: -1 } })
          assert.equal(pose.length, parts)
          for (let { dx = 0, dy = 0, squash, until = 1 } of pose) {
            assert.ok(Math.abs(dx) <= 0.25 && Math.abs(dy) <= 0.25, `${dx}, ${dy} at ${now}`)
            assert.ok(until > 0.3 && until <= 1)
            assert.ok(!squash || (squash.by > 0 && squash.by <= 1))
          }
        }
      }
    })
  }
})
