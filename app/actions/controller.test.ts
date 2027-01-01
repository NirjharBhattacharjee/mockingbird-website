import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { RELEASE, whatsOut } from '../release.ts'
import { router } from '../router.ts'
import { routes } from '../routes.ts'
import { SECTIONS } from './home/sections.ts'

const get = (path: string) => router.fetch(new URL(path, 'http://localhost'))

describe('root controller', () => {
  it('GET / returns the home page', async () => {
    let response = await get(routes.home.href())

    assert.equal(response.status, 200)
    assert.match(response.headers.get('Content-Type') ?? '', /text\/html/)
    let body = await response.text()
    assert.match(body, /<html[\s>]/)
    // every section, in order
    assert.deepEqual([...body.matchAll(/data-scene="([^"]+)"/g)].map((m) => m[1]), SECTIONS.map((s) => s.id))
    assert.equal(body.match(/<h1[\s>]/g)?.length, 1)
  })

  it('says what is out on every page, and never a date for what is not', async () => {
    for (let path of [routes.home.href(), routes.docs.href()]) {
      let body = await (await get(path)).text()
      assert.ok(body.includes(`/releases/tag/v${RELEASE.version}"`), path)
      assert.ok(body.includes(whatsOut), path)
    }
  })

  it('keeps theme-init.js attributes across client-side navigations', async () => {
    // Without this, going home from /docs dropped the js class (showing the
    // text wordmark) and the saved flavor. See issue #2.
    let body = await (await get(routes.home.href())).text()

    assert.match(body, /<html[^>]* data-rmx-preserve-attrs="class style data-flavor"/)
  })

  it('GET /docs renders the user guide from the copied docs', async () => {
    let response = await get(routes.docs.href())
    let body = await response.text()

    assert.equal(response.status, 200)
    assert.match(body, /<h1[^>]*>User guide<\/h1>/)
    assert.match(body, /id="quick-start"/)
    // links between docs stay on the site, links into the repo go to GitHub
    assert.match(body, /href="\/docs\/philosophy"/)
    assert.match(body, /href="https:\/\/github\.com\/NirjharBhattacharjee\/mockingbird\/blob\/staging\/scripts\/install\.sh"/)
  })

  it('GET /docs/philosophy keeps GitHub-style anchors', async () => {
    let body = await (await get(routes.docs.href({ slug: 'philosophy' }))).text()

    assert.match(body, /id="1-why-this-exists"/)
    assert.match(body, /href="#1-why-this-exists"/)
  })

  it('GET /docs/models keeps the double dash GitHub makes for an em dash', async () => {
    let body = await (await get(routes.docs.href({ slug: 'models' }))).text()

    assert.match(body, /id="3-speech-to-text--whisper"/)
  })

  it('GET /docs/<unknown> is a 404', async () => {
    let response = await get(routes.docs.href({ slug: 'nope' }))

    assert.equal(response.status, 404)
  })
})
