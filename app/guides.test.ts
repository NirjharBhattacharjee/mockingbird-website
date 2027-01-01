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

    it(`${guide.path} is there for agents, and linked from every page`, async () => {
      let plain = await ask(`${guide.path}.md`)
      assert.equal(plain.status, 200)
      assert.ok((await plain.text()).startsWith(`# ${guide.title}\n`))
      assert.ok((await (await ask('/llms.txt')).text()).includes(`${guide.path}.md`))
      assert.ok((await (await ask('/docs')).text()).includes(`href="${guide.path}"`))
    })
  }

  it('leaves other addresses a 404', async () => {
    for (let path of ['/nope', '/nope.md']) assert.equal((await ask(path)).status, 404)
  })
})
