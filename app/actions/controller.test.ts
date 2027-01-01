import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { movedPaths } from '../docs-moved.ts'
import { outToday, RELEASE, whatsOut } from '../release.ts'
import { router } from '../router.ts'
import { routes } from '../routes.ts'
import { tools } from '../tools.ts'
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

  it('links every tool to its own page', async () => {
    let body = await (await get(routes.home.href())).text()
    let crew = body.slice(body.indexOf('id="tools"'), body.indexOf('id="local"'))
    let linked = [...crew.matchAll(/href="(\/docs\/tools\/[^"]+)"[^>]*>([^<]+)</g)].map(([, href, name]) => [name, href])
    assert.deepEqual(linked.map(([name]) => name).sort(), tools().map((tool) => tool.name).sort())
    for (let [name, href] of linked) {
      assert.equal(href, `/docs/tools/${name}`)
      assert.equal((await get(href)).status, 200, href)
    }
  })

  it('says what is out on every page, and never a date for what is not', async () => {
    // the home page says it under its buttons, every other page in the strip on top
    for (let [path, says] of [[routes.home.href(), outToday], [routes.docs.href(), whatsOut]]) {
      let body = await (await get(path)).text()
      assert.ok(body.includes(`/releases/tag/v${RELEASE.version}"`), path)
      assert.ok(body.includes(says), path)
    }
  })

  it('keeps theme-init.js attributes across client-side navigations', async () => {
    // Without this, going home from /docs dropped the js class (showing the
    // text wordmark) and the saved flavor. See issue #2.
    let body = await (await get(routes.home.href())).text()

    assert.match(body, /<html[^>]* data-rmx-preserve-attrs="class style data-flavor"/)
  })

  it('GET /docs renders the docs\' own first page', async () => {
    let response = await get(routes.docs.href())
    let body = await response.text()

    assert.equal(response.status, 200)
    assert.match(body, /<h1[^>]*>What do you want to do\?<\/h1>/)
    assert.match(body, /href="\/docs\/start\/install"/)
  })

  it('sends every old docs address to what replaced it', async () => {
    for (let path of movedPaths()) {
      let response = await router.fetch(new URL(routes.docs.href({ path }), 'http://localhost'), { redirect: 'manual' })
      let to = response.headers.get('Location') ?? ''

      assert.equal(response.status, 301, path)
      if (to.startsWith('https://github.com/')) continue
      let [page, id] = to.split('#')
      let body = await (await get(page)).text()
      assert.ok(!id || body.includes(`id="${id}"`), `${path} goes to ${to}, which isn't there`)
      assert.match(body, /<article/, `${path} goes to ${to}, which isn't a page`)
    }
  })

  it('GET /docs/philosophy has an anchor for each heading', async () => {
    let body = await (await get(routes.docs.href({ path: 'philosophy' }))).text()

    assert.match(body, /id="where-it-came-from"/)
    assert.match(body, /href="#where-it-came-from"/)
  })

  it('GET /docs/<unknown> is a 404', async () => {
    let response = await get(routes.docs.href({ path: 'nope' }))

    assert.equal(response.status, 404)
  })
})
