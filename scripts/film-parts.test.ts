import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { cutsOf, toVtt } from './film-parts.ts'

describe('films', () => {
  it('finds the cuts, with speed and transitions counted', () => {
    let clips = [{ from: 10, to: 12 }, { from: 0, to: 4, speed: 2 }, { from: 5, to: 8, transition: { duration: 0.5 } }]

    assert.deepEqual(cutsOf({ clips }), [0, 2, 3.5])
  })

  it('turns a transcript into WebVTT', () => {
    let srt = '1\r\n00:00:00,300 --> 00:00:02,900\r\nWhat brings you here?\r\n\r\n2\r\n00:00:03,480 --> 00:00:04,950\r\nA dragon.\r\n'

    assert.equal(toVtt(srt), 'WEBVTT\n\n00:00:00.300 --> 00:00:02.900\nWhat brings you here?\n\n00:00:03.480 --> 00:00:04.950\nA dragon.\n')
    assert.match(toVtt(srt, true), /02\.900 line:5%\n/)
    assert.throws(() => toVtt('not a transcript'), /Not an SRT cue/)
  })
})
