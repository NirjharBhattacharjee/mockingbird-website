import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import type { Palette, RGB } from './palette.ts'
import { WORD, createGlitches, wordBands } from './word.ts'

const C: RGB = [100, 150, 200]
const palette = { light: false, bg: [0, 0, 0], text: [255, 255, 255], sky: C, teal: [0, 200, 100], blue: [0, 0, 200], lavender: [180, 180, 250], mauve: [200, 100, 200] } as unknown as Palette

describe('the wordmark', () => {
  it('has the same colors all through the word, until a new one passes from left to right', () => {
    let middle = wordBands(palette, 2600 * 0.4, false)
    assert.equal(middle.length, WORD.length)
    for (let letter of middle) assert.deepEqual(letter, middle[0])
    let passing = wordBands(palette, 2600 * 0.82, false)
    assert.notDeepEqual(passing[0], passing.at(-1))
  })

  it('holds still with reduced motion', () => {
    assert.deepEqual(wordBands(palette, 0, true), wordBands(palette, 2600 * 0.9 * 7, true))
  })
})

describe('a glitch', () => {
  it('takes half a letter away or slips part of it a cell, and is over in a moment', () => {
    let glitches = createGlitches()
    let all = () => Array.from(WORD, (_, letter) => Array.from({ length: 100 }, (_, i) => glitches.shift(letter, i % 10, Math.floor(i / 10))))
    for (let now = 0; now < 50_000; now += 500) {
      glitches.start(now)
      let hit = all().filter((letter) => letter.some((moved) => moved !== undefined))
      assert.equal(hit.length, 1)
      let gone = hit[0].filter((moved) => moved === null).length
      let slipped = hit[0].filter((moved) => moved === 1 || moved === -1).length
      assert.ok(gone ? gone === 50 && !slipped : slipped > 0 && slipped < 100)
      glitches.tidy(now + 300)
      assert.ok(all().flat().every((moved) => moved === undefined))
    }
  })
})
