import * as assert from 'remix/assert'
import { readFileSync } from 'node:fs'
import { describe, it } from 'remix/test'

import { router } from './router.ts'
import { versioned } from './versioned.ts'

const ask = (path: string, init?: RequestInit) => router.fetch(new Request(new URL(path, 'http://localhost'), init))
const caching = async (path: string) => (await ask(path)).headers.get('Cache-Control')
const FOR_GOOD = 'public, max-age=31536000, immutable'

describe('repeat visits', () => {
  it('lets browsers keep what has a version, and ask again for the rest', async () => {
    assert.equal(await caching(versioned('/brand/icon-32.png')), FOR_GOOD)
    assert.equal(await caching('/brand/icon-32.png'), 'no-cache')
    // never a page, or a file that isn't there
    assert.notEqual(await caching('/?v=1'), FOR_GOOD)
    assert.notEqual(await caching('/media/nope.avif?v=1'), FOR_GOOD)
  })

  it('still sends part of a file, which films need to seek, and a 304', async () => {
    let part = await ask('/brand/icon-512.png?v=1', { headers: { Range: 'bytes=0-99' } })
    assert.equal(part.status, 206)
    assert.equal(part.headers.get('Content-Range')?.split('/')[0], 'bytes 0-99')
    assert.equal((await part.arrayBuffer()).byteLength, 100)
    let etag = (await ask('/brand/icon-32.png?v=1')).headers.get('ETag')!
    assert.equal((await ask('/brand/icon-32.png?v=1', { headers: { 'If-None-Match': etag } })).status, 304)
  })

  it('names each font by what is in it', () => {
    let css = readFileSync(new URL('./styles/app.css', import.meta.url), 'utf8')
    let fonts = [...css.matchAll(/url\("(\/fonts\/[^"?]+)([^"]*)"\)/g)]
    assert.equal(fonts.length, 4)
    for (let [, path, version] of fonts) assert.equal(path + version, versioned(path))
  })

  it('gives the page no script, style or font to ask about again', async () => {
    let html = await (await ask('/')).text()
    let files = [...html.matchAll(/<(?:link rel="(?:preload|modulepreload|icon)"[^>]* href|script [^>]*src)="([^"]+)"/g)].map(([, path]) => path)
    assert.ok(files.length > 10)
    for (let path of files) assert.equal(await caching(path), FOR_GOOD, path)
  })
})
