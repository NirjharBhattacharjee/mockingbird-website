import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'
import { renderToString } from 'remix/component/server'

import { AppWindow } from './actions/home/window.tsx'
import { clock } from './actions/public/lib/clock.ts'
import { credit } from './credits.ts'
import { film, filmNames, filmUrl, filmWords } from './films.ts'
import { media } from './media.ts'
import { router } from './router.ts'
import { Film } from './ui/film.tsx'
import { Loop } from './ui/loop.tsx'

const onDisk = (url: string) => Bun.file(new URL(`../public${url.split('?')[0]}`, import.meta.url))

/** The most a film may weigh, in MB. The hosting has a monthly limit. */
const BUDGET = { film: { av1: 4, h264: 7 }, loop: { av1: 0.6, h264: 1.2 }, copy: { av1: 1.2, h264: 2 } }

describe('films', () => {
  for (let name of filmNames()) {
    it(`${name} has its files, words, credit and a light enough weight`, async () => {
      let it = film(name)

      assert.ok(it.title.length > 5 && it.alt.length > 60, 'say what happens in it')
      assert.ok(credit(it.credit), `no film called ${it.credit} in credits.ts`)
      assert.equal(media(`${it.copyOf ?? name}-poster`).credit, it.credit)
      for (let codec of ['av1', 'h264'] as const) {
        let file = onDisk(filmUrl(name, `${codec}.mp4`))
        assert.ok(await file.exists(), `${file.name} is missing`)
        let most = BUDGET[it.copyOf ? 'copy' : it.loop ? 'loop' : 'film'][codec]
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

    assert.match(html, /<noscript>.*<video[^>]* controls[^>]*>.*<\/noscript>/s)
    for (let [tag] of html.matchAll(/<video[^>]*>/g)) assert.match(tag, / preload="none"/)
    assert.ok(!/<video[^>]* autoplay/i.test(html))
    assert.match(html, /<track[^>]* kind="captions"/)
    assert.match(html, /gatekeepers/)
    assert.match(html, /© 2010 Blender Foundation/)
    assert.match(html, /creativecommons\.org/)
  })

  it("plays in the app's window without JavaScript too", async () => {
    let html = await renderToString(<AppWindow />)

    assert.match(html, /<noscript>.*<video[^>]* controls[^>]* poster="[^"]+"[^>]*>.*<\/noscript>/s)
  })

  it('draws its own clips on its timeline, and names every button', async () => {
    let html = await renderToString(<Film name="sintel-trailer" />)

    assert.equal(html.match(/class="film-clip"/g)?.length, film('sintel-trailer').cuts?.length)
    for (let name of ['Play', 'Turn the sound off', 'Captions', 'Full screen']) assert.ok(html.includes(`aria-label="${name}"`), name)
    assert.ok(!(await renderToString(<Film name="spring-calm" />)).includes('data-film-captions'), 'nobody speaks in Spring')
  })

  it('never starts a loop from the page itself, and always has a button to stop it', async () => {
    let html = await renderToString(<Loop name="charge-loop" />)

    assert.ok(!/autoplay/i.test(html))
    for (let [tag] of html.matchAll(/<video[^>]*>/g)) {
      assert.match(tag, / muted/)
      assert.match(tag, / preload="none"/)
      assert.match(tag, / aria-label="[^"]{60,}"/)
    }
    assert.match(html, /<button[^>]* data-loop-toggle/)
    assert.match(html, /© 2022 Blender Studio/)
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
