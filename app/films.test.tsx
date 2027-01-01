import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'
import { renderToString } from 'remix/component/server'

import { credit } from './credits.ts'
import { clock, film, filmNames, filmUrl, filmWords } from './films.ts'
import { media } from './media.ts'
import { router } from './router.ts'
import { Film } from './ui/film.tsx'

const onDisk = (url: string) => Bun.file(new URL(`../public${url.split('?')[0]}`, import.meta.url))

/** The most a film may weigh, in MB. The hosting has a monthly limit. */
const BUDGET = { film: { av1: 4, h264: 7 }, loop: { av1: 0.6, h264: 1.2 } }

describe('films', () => {
  for (let name of filmNames()) {
    it(`${name} has its files, words, credit and a light enough weight`, async () => {
      let it = film(name)

      assert.ok(it.title.length > 5 && it.alt.length > 60, 'say what happens in it')
      assert.ok(credit(it.credit), `no film called ${it.credit} in credits.ts`)
      assert.equal(media(`${name}-poster`).credit, it.credit)
      for (let codec of ['av1', 'h264'] as const) {
        let file = onDisk(filmUrl(name, `${codec}.mp4`))
        assert.ok(await file.exists(), `${file.name} is missing`)
        let most = BUDGET[it.loop ? 'loop' : 'film'][codec]
        assert.ok(file.size < most * 1024 * 1024, `${file.name} is ${Math.round(file.size / 1024)} kB, over ${most} MB`)
      }
      if (it.captions) assert.ok(filmWords(name).length > 3)
    })
  }

  it('says how to make one that is missing', () => {
    assert.throws(() => film('nope'), /bun scripts\/film\.ts nope/)
  })

  it('works without JavaScript, and downloads nothing until you press play', async () => {
    let html = await renderToString(<Film name="sintel-trailer" />)

    assert.match(html, /<video[^>]* controls[^>]*>/)
    assert.match(html, /<video[^>]* preload="none"/)
    assert.ok(!/<video[^>]* autoplay/i.test(html))
    assert.match(html, /<track[^>]* kind="captions"/)
    assert.match(html, /gatekeepers/)
    assert.match(html, /© 2010 Blender Foundation/)
    assert.match(html, /creativecommons\.org/)
  })

  it('serves a part of a film to keep, so you can jump around in it', async () => {
    let response = await router.fetch(new Request(`http://localhost${filmUrl('sintel-trailer', 'av1.mp4')}`, { headers: { Range: 'bytes=0-99' } }))

    assert.equal(response.status, 206)
    assert.equal(response.headers.get('content-type'), 'video/mp4')
    assert.match(response.headers.get('cache-control') ?? '', /immutable/)
  })

  it('writes time like the editor does', () => {
    assert.equal(clock(0), '0:00')
    assert.equal(clock(72.9), '1:12')
  })
})
