import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { type Ground, type Place, feeds, plan } from './landing.ts'
import { layout, measure } from './pixel-font.ts'

const WORD = layout('mockingbird')
const COLS = measure('mockingbird')
const ROWS = 51
const SCREENS: Record<string, Ground> = {
  laptop: { word: { x: 64, y: 50, cell: 16 }, window: { x: 60, y: 420, cellW: 16.1, cellH: 16.2 } },
  phone: { word: { x: 16, y: 40, cell: 4 }, window: { x: 16, y: 440, cellW: 4.4, cellH: 4.4 } },
}
const each = (run: (at: Ground, to: Place) => void) => {
  for (let at of Object.values(SCREENS)) for (let to of ['window', 'word'] as const) run(at, to)
}

describe('the landing', () => {
  it('feeds every column of the window from the word, feet first', () => {
    let lists = feeds(WORD, COLS)
    assert.equal(lists.length, COLS)
    lists.forEach((list, c) => {
      assert.ok(list.length > 0)
      // straight down, or a column or two over for the gaps between letters
      assert.ok(Math.abs(WORD[list[0]].x - c) <= 2)
      list.forEach((cell, n) => assert.ok(n === 0 || WORD[cell].y < WORD[list[n - 1]].y))
    })
  })

  it('uses every pixel of the word', () => {
    each((at, to) => assert.equal(new Set(plan(WORD, COLS, ROWS, at, to).of).size, WORD.length))
  })

  it('never lands a pixel before it has left', () => {
    each((at, to) => {
      let { leave, land, end } = plan(WORD, COLS, ROWS, at, to)
      leave.forEach((t, i) => assert.ok(t >= 0 && t < land[i] && land[i] <= end))
    })
  })

  it('fills a column from the floor, and calls it full once its last pixel is in', () => {
    let { land, full } = plan(WORD, COLS, ROWS, SCREENS.laptop, 'window')
    for (let c = 0; c < COLS; c++) {
      let column = Array.from({ length: ROWS }, (_, row) => land[row * COLS + c])
      assert.ok(column[ROWS - 1] < column[ROWS / 2 | 0] && column[ROWS / 2 | 0] < column[0])
      assert.equal(full[c], Math.max(...column))
    }
  })

  it('is over in about two seconds, and quicker on the way back', () => {
    for (let at of Object.values(SCREENS)) {
      let down = plan(WORD, COLS, ROWS, at, 'window').end
      let up = plan(WORD, COLS, ROWS, at, 'word').end
      assert.ok(down < 2000, `${down}`)
      assert.ok(up < down)
    }
  })
})
