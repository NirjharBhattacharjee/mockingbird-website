import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { mark } from './quiet.ts'

const COLS = 12
const ROWS = 11
const CELL = 6
const LINE = { top: 30, bottom: 36, left: 30, right: 42 }

/** The grid as rows of text: # is on the words, - is near them, and . is clear. */
function picture(lines: (typeof LINE)[], scroll = 0, grid: Uint8Array = new Uint8Array(COLS * ROWS)) {
  let cells = [...mark(grid, lines, COLS, ROWS, CELL, scroll)].map((what) => '.-#'[what]).join('')
  return Array.from({ length: ROWS }, (_, y) => cells.slice(y * COLS, (y + 1) * COLS))
}

const CLEAR = '............'
const ONE = [
  CLEAR,
  '.----------.',
  '.----------.',
  '.----------.',
  '.---####---.',
  '.---####---.',
  '.---####---.',
  '.----------.',
  '.----------.',
  '.----------.',
  CLEAR,
]

describe('where the words are', () => {
  it('marks the cells on a line, and the air round it', () => {
    assert.deepEqual(picture([LINE]), ONE)
  })

  it('follows the page as it scrolls', () => {
    assert.deepEqual(picture([LINE], CELL), [...ONE.slice(1), CLEAR])
  })

  it('keeps a line that is in the air of another', () => {
    let next = { ...LINE, top: LINE.top + 3 * CELL, bottom: LINE.bottom + 3 * CELL }
    let both = picture([LINE, next])
    assert.deepEqual(both.slice(3, 10), ['.----------.', ...Array(6).fill('.---####---.')])
    // and one from another part of the page, marked after it
    let grid = mark(new Uint8Array(COLS * ROWS), [next], COLS, ROWS, CELL, 0)
    assert.deepEqual(picture([LINE], 0, grid), both)
  })

  it('leaves out what has scrolled away, and stays inside the grid', () => {
    assert.deepEqual(picture([LINE], 400), Array(ROWS).fill(CLEAR))
    assert.deepEqual(picture([{ top: 0, bottom: 66, left: -50, right: 500 }]), Array(ROWS).fill('############'))
  })
})
