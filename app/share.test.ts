import * as assert from 'remix/assert'
import { readFileSync } from 'node:fs'
import { describe, it } from 'remix/test'

import { media } from './media.ts'
import { SITE_URL, sitePages } from './pages.ts'
import { router } from './router.ts'
import { SHARES, type Share } from './share.ts'

const ask = (path: string) => router.fetch(new URL(path, 'http://localhost'))

/** A JPEG's width and height, from its start-of-frame marker. */
function size(jpeg: Buffer): string {
  for (let at = 2; at < jpeg.length; at += 2 + jpeg.readUInt16BE(at + 2)) {
    if (jpeg[at + 1] >= 0xc0 && jpeg[at + 1] <= 0xc2) return `${jpeg.readUInt16BE(at + 7)}x${jpeg.readUInt16BE(at + 5)}`
  }
  return 'unknown'
}

describe('share pictures', () => {
  it('has each one at 1200x630 and under 200 kB', () => {
    for (let name of Object.keys(SHARES)) {
      let jpeg = readFileSync(new URL(`../public/share/${name}.jpg`, import.meta.url))
      assert.equal(size(jpeg), '1200x630', name)
      assert.ok(jpeg.length < 200_000, `${name} is ${jpeg.length} bytes`)
    }
  })

  it('credits the film in the picture', () => {
    for (let share of Object.values(SHARES) as Share[]) assert.equal(share.credit, media(share.picture).credit)
  })

  it('gives every page one that answers, with its size and what it shows', async () => {
    for (let path of sitePages()) {
      let html = await (await ask(path)).text()
      let tag = (name: string) => html.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]+)"`))?.[1] ?? ''
      assert.ok(tag('og:image').startsWith(`${SITE_URL}/share/`), path)
      let picture = await ask(tag('og:image').slice(SITE_URL.length))
      assert.equal(picture.status, 200)
      assert.equal(picture.headers.get('Content-Type'), tag('og:image:type'))
      assert.equal(`${tag('og:image:width')}x${tag('og:image:height')}`, '1200x630')
      assert.ok(tag('og:image:alt').length > 20, path)
      assert.equal(tag('twitter:card'), 'summary_large_image')
    }
  })
})
