import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'
import { renderToString } from 'remix/component/server'

import { media } from './media.ts'
import { Compare } from './ui/compare.tsx'

describe('before and after', () => {
  it('is two pictures with their names, and a slider with a name of its own', async () => {
    let html = await renderToString(<Compare before="spring-as-shot" after="spring-graded" label="Compare the shot" />)

    assert.equal(html.match(/<img /g)?.length, 2)
    assert.match(html, /<figcaption>As shot<\/figcaption>/)
    assert.match(html, /<figcaption>Graded<\/figcaption>/)
    assert.match(html, /<input[^>]* type="range"[^>]* aria-label="Compare the shot"/)
  })

  it('shows the same frame at the same size', () => {
    let [a, b] = [media('spring-as-shot'), media('spring-graded')]
    assert.deepEqual([a.width, a.height], [b.width, b.height])
  })
})
