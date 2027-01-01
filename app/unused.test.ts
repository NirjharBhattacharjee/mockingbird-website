// Every picture, film and sound the repo holds must be shown somewhere, so what
// a page stops using doesn't stay behind.
import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { filmNames } from './films.ts'
import { FLAVOURS, media, mediaUrl, pictureNames, webpWidth } from './media.ts'
import { sitePages } from './pages.ts'
import { RECORDED, recordingFile, recordingNames, SHAPES } from './recordings.ts'
import { router } from './router.ts'
import { SHARES } from './share.ts'
import { soundNames } from './sounds.ts'

/** No page shows it yet, but one being written will. Take it off here then. */
const KEPT = ['fixes']

const html = (await Promise.all(sitePages().map(async (path) => (await router.fetch(new URL(path, 'http://localhost'))).text()))).join('\n')
// what asks for a picture besides a page: a share picture, and a film for its poster
const asked = [...Object.values(SHARES).map((share) => share.picture), ...filmNames().map((name) => `${name}-poster`)]

const filesOf = (name: string) => {
  let it = media(name)
  return (it.flavours ?? FLAVOURS.slice(0, 1)).flatMap((flavour) =>
    [...it.widths.map((width) => mediaUrl(name, width, 'avif', flavour)), mediaUrl(name, webpWidth(it), 'webp', flavour)].map((url) => url.split('?')[0]),
  )
}

const none = (left: string[]) => assert.deepEqual(left, [], `nothing asks for: ${left.join(', ')}`)

describe('nothing left behind', () => {
  it('shows every picture in content/media', () => {
    none(
      pictureNames().filter(
        (name) => !KEPT.includes(name) && !asked.includes(name) && !html.includes(`data-picture="${name}"`) && !filesOf(name).some((file) => html.includes(file)),
      ),
    )
  })

  it('plays every sound', () => {
    none(soundNames().filter((name) => !html.includes(`/media/sounds/${name}.`)))
  })

  it('has no file in public/media that nothing asks for', () => {
    let owned = new Set([
      ...pictureNames().flatMap(filesOf),
      ...filmNames().flatMap((name) => ['av1.mp4', 'h264.mp4', 'vtt', 'levels'].map((type) => `/media/films/${name}.${type}`)),
      ...recordingNames().flatMap((name) => SHAPES.flatMap((shape) => RECORDED.flatMap((flavour) => (['av1', 'h264'] as const).map((codec) => recordingFile(name, shape, flavour, codec))))),
      ...soundNames().flatMap((name) => [`/media/sounds/${name}.m4a`, `/media/sounds/${name}.levels`]),
    ])
    let files = [...new Bun.Glob('**/*').scanSync(new URL('../public/media', import.meta.url).pathname)]

    none(files.map((file) => `/media/${file}`).filter((url) => !owned.has(url) && !html.includes(url)))
  })
})
