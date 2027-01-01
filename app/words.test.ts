import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { loadDoc } from './docs-markdown.ts'
import { linkWords, wordIds } from './words.ts'

const to = (id: string, word: string) => `<a class="word" href="/docs/help/words#${id}">${word}</a>`

describe('words that need explaining', () => {
  it('link to what they mean the first time, and once more in a fold', () => {
    assert.equal(
      linkWords('<p>A LUT at -14 LUFS. That LUT.</p><details class="fold"><summary>LUT</summary><p>A LUT</p></details><p>LUT</p>'),
      `<p>A ${to('lut-file', 'LUT')} at -14 ${to('lufs', 'LUFS')}. That LUT.</p><details class="fold"><summary>LUT</summary><p>A ${to('lut-file', 'LUT')}</p></details><p>LUT</p>`,
    )
  })

  it('stay as they are in code, headings, links and what you copy', () => {
    for (let html of ['<h2>LUFS</h2>', '<code>JSON</code>', '<p class="ask-text" data-text>Use my LUT</p>', '<a href="x">A LUT</a> and a LUT', '<p>Where to stop, in seconds</p>']) {
      assert.equal(linkWords(html), html)
    }
  })

  it('are all on the page of words', async () => {
    let { html } = (await loadDoc('help/words'))!
    for (let id of wordIds()) assert.ok(html.includes(`<h3 id="${id}">`), `content/docs/help/words.md has no ### for ${id}`)
    assert.ok(!html.includes('class="word"'))
  })
})
