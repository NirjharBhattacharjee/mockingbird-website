import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'
import { renderToString } from 'remix/component/server'

import { credit } from './credits.ts'
import { FLAVOURS, media, mediaUrl, pictureNames, webpWidth } from './media.ts'
import { Picture } from './ui/picture.tsx'

const onDisk = (url: string) => Bun.file(new URL(`../public${url.split('?')[0]}`, import.meta.url))

/** The most an AVIF may weigh at each width, in kB. Heavy pictures make a slow page. */
const BUDGET = [
  [800, 70],
  [1600, 190],
  [2400, 320],
  [3200, 420],
]

describe('pictures', () => {
  for (let name of pictureNames()) {
    it(`${name} has its files, words and a light enough weight`, async () => {
      let it = media(name)

      assert.ok(it.alt.length > 20, 'say what the picture shows')
      assert.ok(!it.credit || credit(it.credit), `no film called ${it.credit} in credits.ts`)
      assert.ok(JSON.stringify(it.mosaic).length < 2000, 'its mosaic is in every page that shows it')
      for (let flavour of it.flavours ?? FLAVOURS.slice(0, 1)) {
        assert.ok(await onDisk(mediaUrl(name, webpWidth(it), 'webp', flavour)).exists())
        for (let width of it.widths) {
          let file = onDisk(mediaUrl(name, width, 'avif', flavour))
          assert.ok(await file.exists(), `${file.name} is missing`)
          let most = BUDGET.find(([w]) => width <= w)?.[1] ?? 420
          assert.ok(file.size < most * 1024, `${file.name} is ${Math.round(file.size / 1024)} kB, over ${most}`)
        }
      }
    })
  }

  it('says how to make one that is missing', () => {
    assert.throws(() => media('nope'), /bun scripts\/media\.ts nope/)
  })

  it('shows without JavaScript: a real <img> with its size and words', async () => {
    let name = pictureNames()[0]
    let html = await renderToString(<Picture name={name} />)

    assert.match(html, /<img[^>]* alt="[^"]{20,}"/)
    assert.match(html, /<img[^>]* width="\d+"/)
    assert.match(html, /<img[^>]* loading="lazy"/)
    assert.match(html, /<source[^>]* type="image\/avif"/)
  })
})
