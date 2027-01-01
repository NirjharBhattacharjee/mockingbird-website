import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { along, clipAt, cut, length, nextStop, placeAt, playingTime, stops, timeAt } from './dock.ts'

describe("the dock, the page's timeline", () => {
  /** A page of three sections that play at 100, 50 and 200 px a second. */
  const page = (tops = [0, 900, 2000], end = 3000) => cut(tops, end, (i, px) => px / [100, 50, 200][i])

  it('plays slowly enough to skim the words, and no faster than a screen in six seconds', () => {
    assert.equal(playingTime(' five  words,\nhalf a second ', 0), 0.5)
    assert.equal(playingTime('word '.repeat(300), 2), 30)
    assert.equal(playingTime('', 2), 12)
  })

  it('cuts the page into clips with no gaps', () => {
    assert.deepEqual(page([-112, 900, 2000]), [
      { from: 0, to: 900, at: 0, lasts: 9 },
      { from: 900, to: 2000, at: 9, lasts: 22 },
      { from: 2000, to: 3000, at: 31, lasts: 5 },
    ])
    assert.equal(length(page()), 36)
  })

  it('keeps a section that starts on the last screen on the timeline', () => {
    assert.deepEqual(page([0, 900, 3400]).at(-1), { from: 3000, to: 3000, at: 51, lasts: 0 })
  })

  it('knows the clip under the playhead', () => {
    assert.equal(clipAt(page(), 0), 0)
    assert.equal(clipAt(page(), 898), 0)
    assert.equal(clipAt(page(), 899.5), 1)
    assert.equal(clipAt(page(), 9999), 2)
    // pulled past the top on a phone
    assert.equal(clipAt(page(), -40), 0)
  })

  it('knows the time anywhere on the page, and the place at any time', () => {
    assert.equal(timeAt(page(), 450), 4.5)
    assert.equal(timeAt(page(), 1450), 20)
    assert.equal(timeAt(page(), 3000), 36)
    for (let y of [0, 450, 900, 1450, 2600, 3000]) assert.equal(placeAt(page(), timeAt(page(), y)), y)
    assert.equal(placeAt(page(), 99), 3000)
    // the last section has nothing left to scroll
    assert.equal(placeAt(page([0, 900, 3400]), 51), 3000)
  })

  it('never runs off either end', () => {
    assert.equal(along(750, 3000), 0.25)
    assert.equal(along(-40, 3000), 0)
    assert.equal(along(3040, 3000), 1)
    assert.equal(along(0, 0), 0)
  })

  it('stops at every cut, and on the way if a section is longer than the screen', () => {
    assert.deepEqual(stops(page(), [], 3000, 1000), [0, 900, 2000, 3000])
    assert.deepEqual(stops(page(), [], 3000, 600), [0, 450, 900, 1450, 2000, 2500, 3000])
  })

  it('stops only where a section says so, if it does', () => {
    assert.deepEqual(stops(page(), [1600, 1900], 3000, 500), [0, 450, 900, 1600, 1900, 2000, 2500, 3000])
  })

  it('takes an arrow key to the stop before or after', () => {
    let step = (y: number, way: 1 | -1) => nextStop([0, 900, 2000, 3000], y, way)
    assert.equal(step(0, 1), 900)
    assert.equal(step(899.5, 1), 2000)
    assert.equal(step(3000, 1), undefined)
    assert.equal(step(1500, -1), 900)
    assert.equal(step(900.4, -1), 0)
    assert.equal(step(0, -1), undefined)
  })
})
