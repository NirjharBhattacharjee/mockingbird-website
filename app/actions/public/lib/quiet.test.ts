import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { mark } from './quiet.ts'

const LINES = [
  { top: 100, bottom: 130, left: 20, right: 60 },
  { top: 900, bottom: 930, left: 0, right: 500 },
]
/** The marked cells, as "x,y". */
const marked = (scroll: number, cols = 10, rows = 20, cell = 10) => {
  let grid = mark(new Uint8Array(cols * rows), LINES, cols, rows, cell, scroll)
  return [...grid].flatMap((on, i) => (on ? [`${i % cols},${Math.floor(i / cols)}`] : []))
}

describe('where the words are', () => {
  it('marks the cells under a line, and only those', () => {
    assert.deepEqual(marked(0), ['2,10', '3,10', '4,10', '5,10', '2,11', '3,11', '4,11', '5,11', '2,12', '3,12', '4,12', '5,12'])
  })

  it('follows the page as it scrolls', () => {
    assert.ok(marked(100).includes('2,0'))
    assert.ok(!marked(100).includes('2,10'))
  })

  it('adds to what another part of the page has marked', () => {
    let grid = mark(new Uint8Array(200).fill(1, 0, 5), LINES, 10, 20, 10, 0)
    assert.equal(grid.filter(Boolean).length, 5 + 12)
  })

  it('leaves out what has scrolled away, and stays inside the grid', () => {
    assert.deepEqual(marked(400), [])
    // the wide line, cut off at the grid's right edge
    assert.equal(marked(800).length, 30)
  })
})
