import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { createAmbient, flock } from './ambient.ts'

const SKY = { W: 1440, H: 900, cell: 10, cx: 1100, cy: 300, pointer: null, words: () => false }

describe('the flock', () => {
  it('is three pixels a bird, and the wings beat together', () => {
    let pixels = flock(5000, SKY, 5)
    assert.equal(pixels.length, 21 * 3)
    for (let i = 0; i < pixels.length; i += 3) {
      let [body, left, right] = pixels.slice(i, i + 3)
      assert.equal(left[1], right[1])
      assert.equal(right[0] - left[0], 10)
      assert.ok(Math.abs(left[1] - body[1]) <= 5)
    }
  })

  it('crosses the screen from left to right, and comes round again', () => {
    // one bird, a tenth of a second apart, for five minutes
    let steps = Array.from({ length: 3000 }, (_, i) => flock(i * 100, SKY, 5)[0][0])
    let back = steps.filter((x, i) => i > 0 && x < steps[i - 1] - 5)
    assert.ok(back.length >= 5 && back.length <= 8, `${back.length} times round`)
    // it never appears in the middle of the sky
    for (let x of back) assert.ok(x < 10, `came back at ${x}`)
  })

  it('hides a bird whole when it passes behind words', () => {
    let all = flock(9000, SKY, 5)
    let [x, y] = all[1]
    let left = flock(9000, { ...SKY, words: (wx, wy) => wx === x && wy === y }, 5)
    assert.equal(left.length, all.length - 3)
    assert.deepEqual(left[0], all[3])
  })

  it('swerves round the pointer', () => {
    let [x, y] = flock(9000, SKY, 5)[0]
    let [x1, y1] = flock(9000, { ...SKY, pointer: { x: x + 20, y } }, 5)[0]
    assert.ok(Math.hypot(x1 - (x + 20), y1 - y) > 100)
  })
})

describe('the other worlds', () => {
  it('draw every pixel of theirs, every frame', () => {
    for (let kind of ['rise', 'fall', 'orbit', 'motes', 'rush'] as const) {
      let ambient = createAmbient(50)
      let drawn = 0
      for (let frame = 0; frame < 3; frame++) ambient(kind, SKY, frame * 16, () => drawn++)
      assert.equal(drawn, 150)
    }
  })
})
