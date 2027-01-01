import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'
import { renderToString } from 'remix/component/server'

import { Tracks } from './ui/tracks.tsx'

describe('the tracks of the timeline', () => {
  it('has a place in the picture and a sentence to show for each one', async () => {
    let html = await renderToString(<Tracks />)
    let css = await Bun.file(new URL('styles/home/hands.css', import.meta.url)).text()
    let ids = [...html.matchAll(/<input[^>]* id="track-(\w+)"/g)].map(([, id]) => id)

    assert.equal(ids.length, 6)
    for (let id of ids) {
      assert.ok(html.includes(`data-track="${id}"`), `${id} has no sentence`)
      assert.ok(css.includes(`.tracks:has(#track-${id}:checked) [data-track="${id}"]`), `nothing shows the sentence of ${id}`)
      if (id !== 'all') assert.ok(css.includes(`.track-${id}, .tracks:has(#track-${id}:checked) { --from`), `hands.css doesn't say where ${id} is`)
    }
  })
})
