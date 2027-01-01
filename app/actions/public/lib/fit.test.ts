import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { canvasScale } from './fit.ts'

describe('the background’s canvas', () => {
  it('has one pixel for each px of the page on a sharp screen', () => {
    for (let dpr of [1, 2, 2.625, 3]) assert.equal(canvasScale(dpr), 1)
  })

  it('has the screen’s own where a px isn’t a whole number of them', () => {
    for (let dpr of [0.9, 1.25, 1.5]) assert.equal(canvasScale(dpr), dpr)
  })
})
