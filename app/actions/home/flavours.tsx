import { FLAVOURS, type Flavour, media, mediaUrl, webpWidth } from '../../media.ts'
import { MadeFrom } from '../../ui/film.tsx'
import { PAGE_SIZES } from '../../ui/picture.tsx'
import { Section } from '../../ui/section.tsx'
import { FlavourSlices } from '../public/flavour-slices.tsx'

type Vars = Record<string, string>

const NAMES: Record<Flavour, string> = { mocha: 'Mocha', macchiato: 'Macchiato', frappe: 'Frappé', latte: 'Latte' }
const PICTURE = 'editor'
// on a phone the picture is as tall as a phone's, and wider than its frame
const SIZES = `(max-width: 767px) 215vw, ${PAGE_SIZES}`

export function Flavours() {
  let it = media(PICTURE)
  return () => (
    <Section
      id="flavours"
      title="One app, four flavours"
      lede={
        <>
          Press a slice, or the <kbd class="kbd">T</kbd> key. The whole page turns that flavour, and so does every picture of the app on it.
        </>
      }
    >
      <figure>
        {/* the picture four times over, each cut down to its own slice */}
        <fieldset class="slices picture-frame px-corners" style={{ '--mosaic-mocha': `url(${it.mosaic.mocha})` } as Vars}>
          <legend class="sr-only">The page’s flavour</legend>
          {FLAVOURS.map((flavour, i) => (
            <label data-flavor={flavour}>
              <input type="radio" class="sr-only" name="flavour" value={flavour} checked={i === 0} />
              <picture>
                <source type="image/avif" srcSet={it.widths.map((w) => `${mediaUrl(PICTURE, w, 'avif', flavour)} ${w}w`).join(', ')} sizes={SIZES} />
                <img src={mediaUrl(PICTURE, webpWidth(it), 'webp', flavour)} alt="" width={it.width} height={it.height} loading="lazy" decoding="async" />
              </picture>
              <span class="slice-name">{NAMES[flavour]}</span>
            </label>
          ))}
        </fieldset>
        <figcaption class="mt-4 text-[0.875rem] text-soft">
          The same flavours are in the app’s Settings. <MadeFrom id={it.credit!} />
        </figcaption>
      </figure>
      <FlavourSlices />
    </Section>
  )
}
