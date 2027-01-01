import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'
import { renderToString } from 'remix/component/server'

import { Hands } from './actions/home/hands.tsx'
import { credit } from './credits.ts'
import { media } from './media.ts'
import { RECORDED, recording, recordingFile, recordingNames, SHAPES } from './recordings.ts'

/** The most one may weigh, in kB. Opening a tab loads one file. */
const BUDGET = { wide: 700, phone: 480 }

describe('the recordings of the editor', () => {
  for (let name of recordingNames()) {
    it(`${name} has every file, a credit and a light enough weight`, async () => {
      let it = recording(name)
      assert.ok(it.alt.length > 60, 'say what happens in it')
      assert.ok(credit(it.credit))
      assert.ok(it.steps.every((start, i) => start < it.seconds && start >= (it.steps[i - 1] ?? 0)))
      for (let shape of SHAPES) {
        assert.ok(media(`hand-${name}${shape === 'phone' ? '-phone' : ''}`))
        for (let flavour of RECORDED) {
          for (let codec of ['av1', 'h264'] as const) {
            let file = Bun.file(new URL(`../public${recordingFile(name, shape, flavour, codec)}`, import.meta.url))
            assert.ok(await file.exists(), `${file.name} is missing`)
            assert.ok(file.size < BUDGET[shape] * 1024, `${file.name} is ${Math.round(file.size / 1024)} kB`)
          }
        }
      }
    })
  }

  it('loads nothing by itself, says what happens, and can be stopped', async () => {
    let html = await renderToString(<Hands />)
    let count = recordingNames().length

    assert.equal(html.match(/<input[^>]* name="hand"/g)?.length, count)
    assert.equal(html.match(/data-toggle/g)?.length, count)
    for (let [tag] of html.matchAll(/<video[^>]*>/g)) {
      assert.match(tag, / preload="none"/)
      assert.ok(!/ (src|autoplay)[=\s>]/i.test(tag))
    }
    for (let name of recordingNames()) assert.ok(html.includes(`value="${name}"`) && html.includes(`data-recording="${name}"`), name)
    assert.equal(html.match(/data-step=/g)?.length, recording('timeline').steps.length)
  })
})
