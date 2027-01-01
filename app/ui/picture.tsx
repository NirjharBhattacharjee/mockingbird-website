import type { Handle, RemixNode } from 'remix/component'

import { cx } from '../actions/public/lib/events.ts'
import { media, mediaUrl, webpWidth } from '../media.ts'

type Vars = Record<string, string>

export interface PictureProps {
  /** Its name in content/media. */
  name: string
  /** How wide it's drawn, for the browser to pick a file by. The page column by default. */
  sizes?: string
  /** Load it at once: only for what's on screen when the page opens. */
  eager?: boolean
  /** One made for a phone, by its name in content/media: there it takes this one's place. */
  narrow?: string
  /** Says something the picture's own alt doesn't, in its place. */
  alt?: string
  caption?: RemixNode
  class?: string
}

/** The widths `.page` gives a picture that fills it. */
export const PAGE_SIZES = '(min-width: 1400px) 1320px, calc(100vw - 2rem)'

/** What counts as a phone: the same as in picture.css. */
const NARROW = '(max-width: 767px)'

const avif = (name: string) => media(name).widths.map((w) => `${mediaUrl(name, w, 'avif')} ${w}w`).join(', ')

/**
 * A picture from content/media. It's an ordinary <picture>, so it shows without
 * JavaScript. With it, public/pictures.tsx sharpens it out of its own mosaic as
 * it comes on screen, and swaps it for the one in the page's flavour.
 */
export function Picture(handle: Handle<PictureProps>) {
  return () => {
    let { name, sizes = PAGE_SIZES, eager, narrow, alt, caption, class: className } = handle.props
    let it = media(name)
    let small = narrow ? media(narrow) : undefined
    let mosaics = Object.entries(it.mosaic).map(([flavour, src]) => [`--mosaic-${flavour}`, `url(${src})`])
    return (
      <figure class={cx('picture', className)} data-picture={name} data-flavours={it.flavours ? it.flavours.join(' ') : undefined}>
        <div
          class="picture-frame px-corners"
          data-narrow={small && ''}
          style={{ 'aspect-ratio': `${it.width} / ${it.height}`, '--narrow': small && `${small.width} / ${small.height}`, ...Object.fromEntries(mosaics) } as Vars}
        >
          <picture>
            {small && (
              <>
                <source media={NARROW} type="image/avif" srcSet={avif(narrow!)} sizes="calc(100vw - 2rem)" width={small.width} height={small.height} />
                <source media={NARROW} type="image/webp" srcSet={mediaUrl(narrow!, webpWidth(small), 'webp')} width={small.width} height={small.height} />
              </>
            )}
            <source type="image/avif" srcSet={avif(name)} sizes={sizes} />
            <img
              src={mediaUrl(name, webpWidth(it), 'webp')}
              alt={alt ?? it.alt}
              width={it.width}
              height={it.height}
              loading={eager ? 'eager' : 'lazy'}
              fetchPriority={eager ? 'high' : undefined}
              decoding="async"
            />
          </picture>
        </div>
        {caption && <figcaption>{caption}</figcaption>}
      </figure>
    )
  }
}
