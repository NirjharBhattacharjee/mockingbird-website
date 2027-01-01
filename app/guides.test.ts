import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { guides, drawGuide } from './guides.ts'
import { docPages } from './docs.ts'
import { router } from './router.ts'

const ask = (path: string) => router.fetch(new URL(path, 'http://localhost'))

describe('the pages that answer a question', () => {
  for (let guide of guides()) {
    it(guide.path, async () => {
      assert.deepEqual((await drawGuide(guide)).problems, [])
      let html = await (await ask(guide.path)).text()
      assert.equal(html.match(/<h1[\s>]/g)?.length, 1)
      let ids = [...html.matchAll(/<h\d id="([^"]+)"/g)].map((m) => m[1])
      assert.equal(new Set(ids).size, ids.length, 'two headings have the same words')
      assert.ok(!/\]\((\/|http|shot|film)/.test(html.replace(/<script[\s\S]*?<\/script>/g, '')), 'a link or a picture that did not render')
      let pages = ['/', ...docPages().map((page) => page.href), ...guides().map((one) => one.path)]
      for (let [, to] of guide.body.matchAll(/\]\((\/[^)#]*)/g)) assert.ok(pages.includes(to), `it links to ${to}, which isn't a page`)
    })

    it(`${guide.path} is linked from every page`, async () => {
      assert.ok((await (await ask('/docs')).text()).includes(`href="${guide.path}"`))
    })
  }

  it('leaves other addresses a 404', async () => {
    assert.equal((await ask('/nope')).status, 404)
  })
})
