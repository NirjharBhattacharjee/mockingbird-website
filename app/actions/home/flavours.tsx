import { FLAVOURS, type Flavour, media, mediaUrl, webpWidth } from '../../media.ts'
import { MadeFrom } from '../../ui/film.tsx'
import { Section } from '../../ui/section.tsx'
import { FlavourSlices } from '../public/flavour-slices.tsx'

type Vars = Record<string, string>

const NAMES: Record<Flavour, string> = { mocha: 'Mocha', macchiato: 'Macchiato', frappe: 'Frappé', latte: 'Latte' }
// as wide as the screen, in a shape for it. A phone's frame is upright, and shows part of a taller one.
const WIDE = 'flavours'
const PHONE = 'editor'

const avif = (name: string, flavour: Flavour) => media(name).widths.map((w) => `${mediaUrl(name, w, 'avif', flavour)} ${w}w`).join(', ')

export function Flavours() {
  let it = media(WIDE)
  return () => (
    <Section
      id="flavours"
      title="One app, four flavours"
      lede={
        <>
          Press a slice
          <span class="pointer-coarse:hidden">
            , or the <kbd class="kbd">T</kbd> key
          </span>
          . The whole page turns that flavour, and every picture of the app with it.
        </>
      }
    >
      <figure>
        {/* the picture four times over, each cut down to its own slice */}
        <fieldset class="slices picture-frame" style={{ '--mosaic-mocha': `url(${it.mosaic.mocha})` } as Vars}>
          <legend class="sr-only">The page’s flavour</legend>
          {FLAVOURS.map((flavour, i) => (
            <label data-flavor={flavour}>
              <input type="radio" class="sr-only" name="flavour" value={flavour} checked={i === 0} />
              <picture>
                <source type="image/avif" media="(max-width: 767px)" srcSet={avif(PHONE, flavour)} sizes="215vw" />
                <source type="image/avif" srcSet={avif(WIDE, flavour)} sizes="100vw" />
                <img src={mediaUrl(WIDE, webpWidth(it), 'webp', flavour)} alt="" width={it.width} height={it.height} loading="lazy" decoding="async" />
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
