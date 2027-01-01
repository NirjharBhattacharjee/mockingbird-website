import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { router } from './router.ts'

const ask = (path: string) => router.fetch(new URL(path, 'http://localhost'))

/** A PNG's width and height, from its header. */
async function size(path: string): Promise<string> {
  let response = await ask(path)
  assert.equal(response.status, 200, path)
  let bytes = new DataView(await response.arrayBuffer())
  return `${bytes.getUint32(16)}x${bytes.getUint32(20)}`
}

describe('icons', () => {
  it('has every icon the page names, at the size it says', async () => {
    let html = await (await ask('/')).text()
    let icons = [...html.matchAll(/<link rel="icon"[^>]* sizes="([^"]+)" href="([^"]+)"/g)]
    assert.equal(icons.length, 3)
    for (let [, sizes, href] of icons) assert.equal(await size(href), sizes)
    assert.equal(await size(html.match(/rel="apple-touch-icon" href="([^"]+)"/)![1]), '180x180')
  })

  it('has every icon the manifest names, at the size it says', async () => {
    let html = await (await ask('/')).text()
    let response = await ask(html.match(/rel="manifest" href="([^"]+)"/)![1])
    assert.match(response.headers.get('Content-Type') ?? '', /application\/manifest\+json/)
    let { icons } = (await response.json()) as { icons: { src: string; sizes: string }[] }
    for (let { src, sizes } of icons) assert.equal(await size(src), sizes)
  })

  it('answers /favicon.ico, for what asks without reading the page', async () => {
    assert.equal((await ask('/favicon.ico')).status, 200)
  })
})
