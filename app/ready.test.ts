import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { brotliCompressSync, brotliDecompressSync, gunzipSync, gzipSync } from 'node:zlib'
import * as assert from 'remix/assert'
import { after, describe, it } from 'remix/test'

import { type Made, readyMade } from './ready.ts'

const dir = mkdtempSync(join(tmpdir(), 'ready-'))
after(() => rmSync(dir, { recursive: true }))

function make(hash: string, type: string, text: string): Made {
  writeFileSync(join(dir, `${hash}.br`), brotliCompressSync(text))
  writeFileSync(join(dir, `${hash}.gzip`), gzipSync(text))
  return { hash, headers: { 'content-type': type, 'cache-control': 'no-cache' } }
}
writeFileSync(
  join(dir, 'index.json'),
  JSON.stringify({ '/': make('aaaa', 'text/html; charset=utf-8', '<h1>Made before you came</h1>'), '/site.css': make('bbbb', 'text/css', 'h1 { color: teal }') }),
)

const site = readyMade(dir)
const get = (path: string, headers: Record<string, string> = {}, method = 'GET') =>
  site.fetch(new Request(`https://mockingbirdvoice.org${path}`, { method, headers: { 'Accept-Encoding': 'gzip, br', ...headers } }))

describe('the site as it was made with its image', () => {
  it('sends a page in the smallest encoding the browser takes', async () => {
    let answer = await get('/')
    assert.equal(answer.headers.get('Content-Encoding'), 'br')
    assert.equal(answer.headers.get('Vary'), 'Accept-Encoding')
    assert.equal(brotliDecompressSync(await answer.arrayBuffer()).toString(), '<h1>Made before you came</h1>')

    answer = await get('/', { 'Accept-Encoding': 'gzip' })
    assert.equal(answer.headers.get('Content-Encoding'), 'gzip')
    assert.equal(gunzipSync(await answer.arrayBuffer()).toString(), '<h1>Made before you came</h1>')
  })

  it('sends nothing twice: a browser with the newest copy is told so', async () => {
    let tag = (await get('/')).headers.get('ETag')!
    for (let asked of [tag, `W/${tag}`, `"old", ${tag}`]) {
      let answer = await get('/', { 'If-None-Match': asked })
      assert.equal(answer.status, 304, asked)
      assert.equal(answer.headers.get('ETag'), tag)
    }
    assert.equal((await get('/', { 'If-None-Match': '"old"' })).status, 200)
  })

  it('lets a browser keep what has ?v= for good, and asks about the rest', async () => {
    assert.match((await get('/site.css?v=1')).headers.get('Cache-Control')!, /immutable/)
    assert.equal((await get('/site.css')).headers.get('Cache-Control'), 'no-cache')
    assert.equal((await get('/?v=1')).headers.get('Cache-Control'), 'no-cache')
  })

  it('sends only the headers when that is all that was asked for', async () => {
    let answer = await get('/', {}, 'HEAD')
    assert.equal(answer.headers.get('Content-Encoding'), 'br')
    assert.equal((await answer.arrayBuffer()).byteLength, 0)
  })

  it('leaves everything else to public/ and the app', async () => {
    assert.equal(await (await get('/healthz')).text(), 'ok')
    assert.equal((await get('/brand/logo.webp')).headers.get('Content-Type'), 'image/webp')
    assert.equal((await get('/docs/')).headers.get('Location'), 'https://mockingbirdvoice.org/docs')
    assert.equal((await get('/docs/start')).headers.get('Location'), '/docs/start/install')
    assert.equal((await get('/nothing-here')).status, 404)
    // a browser that takes neither encoding gets the app's own answer
    assert.match(await (await get('/', { 'Accept-Encoding': 'identity' })).text(), /The video editor you talk to/)
  })
})
