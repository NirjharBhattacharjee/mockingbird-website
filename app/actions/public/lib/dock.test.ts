import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { along, clipAt, cut, nextCut, readingTime } from './dock.ts'

describe("the dock, the page's timeline", () => {
  it('is as long as the page takes to read', () => {
    assert.equal(readingTime(''), 0)
    assert.equal(readingTime(' four  words\na second '), 1)
  })

  it('cuts the page into clips with no gaps', () => {
    assert.deepEqual(cut([-112, 900, 2000], 3000), [
      { from: 0, to: 900 },
      { from: 900, to: 2000 },
      { from: 2000, to: 3000 },
    ])
  })

  it('keeps a section that starts on the last screen on the timeline', () => {
    assert.deepEqual(cut([0, 900, 3400], 3000).at(-1), { from: 3000, to: 3000 })
  })

  it('knows the clip under the playhead', () => {
    let clips = cut([0, 900, 2000], 3000)
    assert.equal(clipAt(clips, 0), 0)
    assert.equal(clipAt(clips, 898), 0)
    assert.equal(clipAt(clips, 899.5), 1)
    assert.equal(clipAt(clips, 9999), 2)
    // pulled past the top on a phone
    assert.equal(clipAt(clips, -40), 0)
  })

  it('never runs off either end', () => {
    assert.equal(along(750, 3000), 0.25)
    assert.equal(along(-40, 3000), 0)
    assert.equal(along(3040, 3000), 1)
    assert.equal(along(0, 0), 0)
  })

  it('steps from cut to cut, and on to the end of the page', () => {
    let clips = cut([0, 900, 2000], 3000)
    let step = (y: number, way: 1 | -1) => nextCut(clips, 3000, y, way)
    assert.equal(step(0, 1), 900)
    assert.equal(step(899.5, 1), 2000)
    assert.equal(step(2400, 1), 3000)
    assert.equal(step(3000, 1), undefined)
    // from the middle of a clip, back to where it starts
    assert.equal(step(1500, -1), 900)
    assert.equal(step(900.4, -1), 0)
    assert.equal(step(0, -1), undefined)
  })
})
