import * as assert from 'remix/assert'
import { readdirSync } from 'node:fs'
import { describe, it } from 'remix/test'

import { SITE_URL, sitePages } from './pages.ts'
import { router } from './router.ts'

const ask = (address: string, init?: RequestInit) => router.fetch(new Request(new URL(address, 'http://localhost'), init))

describe('crawling', () => {
  it('lists every page in the sitemap, and each one answers at that address', async () => {
    let response = await ask('/sitemap.xml')
    assert.match(response.headers.get('Content-Type') ?? '', /xml/)
    let listed = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc)
    assert.deepEqual(listed, sitePages().map((path) => (path === '/' ? `${SITE_URL}/` : SITE_URL + path)))
    for (let loc of listed) {
      let page = await ask(new URL(loc).pathname)
      assert.equal(page.status, 200)
      assert.ok((await page.text()).includes(`<link rel="canonical" href="${loc}"`), `${loc} names itself`)
    }
  })

  it('gives each page a title and a description of its own, short enough to show whole', async () => {
    let seen = new Set<string>()
    for (let path of sitePages()) {
      let html = (await (await ask(path)).text()).replaceAll('&amp;', '&')
      let title = html.match(/<title>([^<]+)</)?.[1] ?? ''
      let description = html.match(/<meta name="description" content="([^"]+)"/)?.[1] ?? ''
      assert.ok(title.length > 10 && title.length < 60, `${path}: "${title}" has ${title.length} characters`)
      assert.ok(description.length > 20 && description.length < 155, `${path}: "${description}" has ${description.length} characters`)
      for (let words of [title, description]) assert.ok(!seen.has(words), `${path} repeats "${words}"`)
      seen.add(title).add(description)
    }
  })

  it('serves the IndexNow key at its own address', async () => {
    let [file, ...more] = readdirSync(new URL('../public/', import.meta.url)).filter((name) => /^[0-9a-f]{32}\.txt$/.test(name))
    assert.equal(more.length, 0)
    assert.equal(await (await ask(`/${file}`)).text(), file.slice(0, 32))
  })

  it('points robots.txt at the sitemap', async () => {
    let body = await (await ask('/robots.txt')).text()
    assert.ok(body.includes(`Sitemap: ${SITE_URL}/sitemap.xml`))
  })

  it('answers 404 with a page that search engines leave out', async () => {
    for (let path of ['/nope', '/docs/nope', '/docs/start/nope']) {
      let response = await ask(path)
      let body = await response.text()
      assert.equal(response.status, 404)
      assert.match(body, /There’s no page here|There&#39;s no page here/)
      assert.match(body, /<meta name="robots" content="noindex"/)
      assert.doesNotMatch(body, /rel="canonical"/)
    }
  })

  it('sends every other address of a page to its one address, for good', async () => {
    let moves = {
      '/docs/': 'http://localhost/docs',
      '/docs/tools/?a=1': 'http://localhost/docs/tools?a=1',
      'http://localhost//elsewhere.com/': 'http://localhost/elsewhere.com',
      'https://www.mockingbirdvoice.org/docs/': `${SITE_URL}/docs`,
      'https://www.mockingbirdvoice.org/': `${SITE_URL}/`,
    }
    for (let [from, to] of Object.entries(moves)) {
      let response = await ask(from)
      assert.equal(response.status, 301)
      assert.equal(response.headers.get('Location'), to)
    }
    assert.equal((await ask('/')).status, 200)
  })
})
