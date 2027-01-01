import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { createInk, solid } from './ink.ts'

const RED = solid(255, 0, 0)
const BLUE = solid(0, 0, 255)

function inked(width = 10, height = 8) {
  let ink = createInk()
  ink.resize(width, height)
  return { ink, at: (x: number, y: number) => ink.pixels[y * width + x] }
}

describe('the shape layer', () => {
  it('writes colors the way an image stores them', () => {
    let bytes = new Uint8Array(new Uint32Array([solid(1, 2, 3)]).buffer)
    assert.deepEqual([...bytes], [1, 2, 3, 255])
  })

  it('draws a square on whole pixels, and nothing outside it', () => {
    let { ink, at } = inked()
    ink.rect(RED, 2.4, 3.6, 2)
    assert.deepEqual([at(2, 4), at(3, 5), at(1, 4), at(4, 4), at(2, 3), at(2, 6)], [RED, RED, 0, 0, 0, 0])
  })

  it('cuts off what hangs over the edge, and never wraps round to the next row', () => {
    let { ink } = inked()
    ink.rect(RED, 9, 7, 5)
    ink.rect(RED, -3, -3, 4)
    ink.rect(RED, 40, 2, 3)
    ink.rect(RED, -9, 2, 3)
    assert.equal(ink.pixels.filter(Boolean).length, 2)
  })

  it('keeps what is in front over what is drawn after it', () => {
    let { ink, at } = inked()
    ink.rectInFront(RED, 1, 1, 2)
    ink.rect(BLUE, 1, 1, 2)
    ink.settle()
    assert.equal(at(1, 1), RED)
  })

  it('names the part to copy, with what the last frame left behind', () => {
    let { ink } = inked()
    assert.equal(ink.changed(), null)
    ink.rect(RED, 1, 1, 2)
    assert.deepEqual(ink.changed(), { x: 1, y: 1, w: 2, h: 2 })
    ink.clear()
    assert.ok(ink.blank && !ink.pixels.some(Boolean))
    ink.rect(RED, 6, 5, 2)
    assert.deepEqual(ink.changed(), { x: 1, y: 1, w: 7, h: 6 })
    ink.clear()
    ink.clear()
    assert.equal(ink.changed(), null)
  })
})
