import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { clock, tenths, timecode } from './clock.ts'

describe("the editor's clocks", () => {
  it('writes minutes and seconds', () => {
    assert.equal(clock(0), '0:00')
    assert.equal(clock(72.9), '1:12')
  })

  it('writes tenths, and never 0:59.10', () => {
    assert.equal(tenths(26.6), '0:26.6')
    assert.equal(tenths(59.97), '1:00.0')
  })

  it('counts frames the way the timeline does', () => {
    assert.equal(timecode(26.6), '00:00:26:14')
    assert.equal(timecode(40), '00:00:40:00')
    // a browser reads a frame's time back a little early: it's still that frame
    assert.equal(timecode(12.3749999), '00:00:12:09')
    assert.equal(timecode(3661.5, 30), '01:01:01:15')
  })
})
