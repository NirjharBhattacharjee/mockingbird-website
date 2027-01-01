import type { Handle, RemixNode } from 'remix/component'

import { cx } from '../actions/public/lib/events.ts'
import { type CreditId, credit } from '../credits.ts'
import { clock, film, filmUrl, filmWords } from '../films.ts'
import { media, mediaUrl, webpWidth } from '../media.ts'

type Vars = Record<string, string>

export interface FilmProps {
  /** Its name in content/films. */
  name: string
  /** Said under it, before whose film it's made from. Its title by default. */
  caption?: RemixNode
  class?: string
}

/** Whose film it's made from. The licence asks for it wherever one shows. */
function MadeFrom(handle: Handle<{ id: string }>) {
  return () => {
    let { title, year, by, href, licence, licenceHref } = credit(handle.props.id as CreditId)!
    return (
      <span class="film-credit">
        Made from <a href={href}>{title}</a>, © {year} {by}, <a href={licenceHref}>{licence}</a>
      </span>
    )
  }
}

/** Both files. The browser takes the first it can play, and asks for nothing until then. */
const sources = (name: string) => {
  let { codecs, loop } = film(name)
  let sound = loop ? '' : ', mp4a.40.2'
  return (['av1', 'h264'] as const).map((codec) => (
    <source src={filmUrl(name, `${codec}.mp4`)} type={`video/mp4; codecs="${codecs[codec]}${sound}"`} />
  ))
}

const poster = (name: string) => mediaUrl(`${name}-poster`, webpWidth(media(`${name}-poster`)), 'webp')

const frame = (name: string): Vars => {
  let { width, height } = film(name)
  return { 'aspect-ratio': `${width} / ${height}`, '--mosaic-any': `url(${media(`${name}-poster`).mosaic.any})` }
}

/**
 * A finished video from content/films, with sound. Its poster is all that
 * loads until someone presses play.
 */
export function Film(handle: Handle<FilmProps>) {
  return () => {
    let { name, caption, class: className } = handle.props
    let it = film(name)
    let words = filmWords(name)
    return (
      <figure class={cx('film', className)} style={{ '--ratio': String(it.width / it.height) } as Vars} data-film={name}>
        <div class="film-player px-corners">
          <div class="film-frame picture-frame" style={frame(name)}>
            <video controls poster={poster(name)} playsInline preload="none" width={it.width} height={it.height} aria-label={it.title}>
              {sources(name)}
              {it.captions && <track kind="captions" src={filmUrl(name, 'vtt')} srcLang="en" label="English" default={it.captions === 'track'} />}
              <a href={filmUrl(name, 'h264.mp4')}>{it.title}</a>
            </video>
          </div>
        </div>
        <figcaption>
          <span class="film-title">{caption ?? it.title}</span> <span class="film-length">{clock(it.seconds)}</span>
          <MadeFrom id={it.credit} />
          <details>
            <summary>What happens in it</summary>
            <p>{it.alt}</p>
            {words.length > 0 && (
              <>
                <p>What they say:</p>
                <ul>{words.map((line) => <li>{line}</li>)}</ul>
              </>
            )}
          </details>
        </figcaption>
      </figure>
    )
  }
}
