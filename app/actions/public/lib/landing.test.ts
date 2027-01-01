import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { type Ground, feeds, plan } from './landing.ts'
import { layout, measure } from './pixel-font.ts'

const WORD = layout('mockingbird')
const ACROSS = measure('mockingbird')
// a laptop's window is as wide as the word, in cells; a phone's half, and taller
const SCREENS: Record<string, { cols: number; rows: number; at: Ground }> = {
  laptop: { cols: ACROSS, rows: 43, at: { word: { x: 64, y: 168, cell: 16 }, window: { x: 60, y: 520, cellW: 16.1, cellH: 16 } } },
  phone: { cols: ACROSS / 2, rows: 61, at: { word: { x: 16, y: 130, cell: 4 }, window: { x: 16, y: 280, cellW: 8.7, cellH: 8.7 } } },
}
const each = (run: (screen: (typeof SCREENS)[string]) => void) => Object.values(SCREENS).forEach(run)

describe('the landing', () => {
  it('feeds every column of the window from the word, feet first', () => {
    each(({ cols }) => {
      let lists = feeds(WORD, cols, ACROSS)
      assert.equal(lists.length, cols)
      lists.forEach((list, c) => {
        assert.ok(list.length > 0)
        // straight down, or a column or two over for the gaps between letters
        assert.ok(Math.abs((WORD[list[0]].x * cols) / ACROSS - c) <= 2)
        list.forEach((cell, n) => assert.ok(n === 0 || WORD[cell].y <= WORD[list[n - 1]].y))
      })
    })
  })

  it('uses every pixel of the word', () => {
    each(({ cols, rows, at }) => assert.equal(new Set(plan(WORD, cols, rows, at, ACROSS).of).size, WORD.length))
  })

  it('never lands a pixel before it has left', () => {
    each(({ cols, rows, at }) => {
      let { leave, land, end } = plan(WORD, cols, rows, at, ACROSS)
      leave.forEach((t, i) => assert.ok(t >= 0 && t < land[i] && land[i] <= end))
    })
  })

  it('fills a column from the floor, and calls it full once its last pixel is in', () => {
    each(({ cols, rows, at }) => {
      let { land, full } = plan(WORD, cols, rows, at, ACROSS)
      for (let c = 0; c < cols; c++) {
        let column = Array.from({ length: rows }, (_, row) => land[row * cols + c])
        assert.ok(column[rows - 1] < column[rows / 2 | 0] && column[rows / 2 | 0] < column[0])
        assert.equal(full[c], Math.max(...column))
      }
    })
  })

  it('is over in two seconds, so the film is there within four', () => {
    each(({ cols, rows, at }) => {
      let { end } = plan(WORD, cols, rows, at, ACROSS)
      assert.ok(end < 2100, `${end}`)
    })
  })
})
