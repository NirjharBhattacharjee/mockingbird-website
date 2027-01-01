import type { Handle, RemixNode } from 'remix/component'

import { FilmPlayer } from '../actions/public/film-player.tsx'
import { clock } from '../actions/public/lib/clock.ts'
import { cx } from '../actions/public/lib/events.ts'
import { type CreditId, credit } from '../credits.ts'
import { film, filmUrl, filmWords } from '../films.ts'
import { media, mediaUrl, webpWidth } from '../media.ts'
import { FilmBar, FilmStart } from './film-controls.tsx'
import { PAGE_SIZES } from './picture.tsx'

type Vars = Record<string, string>

export interface FilmProps {
  /** Its name in content/films. */
  name: string
  /** Said under it, before whose film it's made from. Its title by default. */
  caption?: RemixNode
  /** How wide it's drawn, for the browser to pick a poster by. */
  sizes?: string
  /** Load the poster at once: only for what's on screen when the page opens. */
  eager?: boolean
  /** In HTML that's put in a page as text: the page runs it, with <FilmPlayers />. */
  asText?: boolean
  class?: string
}

/** Whose film it's made from. The licence asks for it wherever one shows. */
export function MadeFrom(handle: Handle<{ id: string }>) {
  return () => {
    let { title, year, by, href, licence, licenceHref } = credit(handle.props.id as CreditId)!
    return (
      <span class="film-credit">
        Made from <a href={href}>{title}</a>, © {year} {by}, <a href={licenceHref}>{licence}</a>
      </span>
    )
  }
}

/** The still a film waits behind: one of the site's pictures, so it sharpens like they do. */
export function Poster(handle: Handle<{ name: string; sizes: string; eager?: boolean }>) {
  return () => {
    let { name, sizes, eager } = handle.props
    let it = media(name)
    return (
      <picture>
        <source type="image/avif" srcSet={it.widths.map((w) => `${mediaUrl(name, w, 'avif')} ${w}w`).join(', ')} sizes={sizes} />
        <img
          src={mediaUrl(name, webpWidth(it), 'webp')}
          alt=""
          width={it.width}
          height={it.height}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : undefined}
          decoding="async"
        />
      </picture>
    )
  }
}

/** Both files. The browser takes the first it can play, and asks for nothing until then. */
export const sources = (name: string) => {
  let { codecs, loop } = film(name)
  let sound = loop ? '' : ', mp4a.40.2'
  return (['av1', 'h264'] as const).map((codec) => (
    <source src={filmUrl(name, `${codec}.mp4`)} type={`video/mp4; codecs="${codecs[codec]}${sound}"`} />
  ))
}

export const posterUrl = (name: string) => mediaUrl(`${name}-poster`, webpWidth(media(`${name}-poster`)), 'webp')

export const frame = (name: string): Vars => {
  let { width, height } = film(name)
  return { 'aspect-ratio': `${width} / ${height}`, '--mosaic-any': `url(${media(`${name}-poster`).mosaic.any})` }
}

/**
 * A finished video from content/films, with sound. Its poster is all that
 * loads until someone presses play. The <video> lies over the poster and is
 * see-through until it has a picture of its own. Without JavaScript it's the
 * browser's own player. A page that shows one needs <Pictures /> too.
 */
export function Film(handle: Handle<FilmProps>) {
  return () => {
    let { name, caption, eager, asText, class: className } = handle.props
    let it = film(name)
    let tall = it.height > it.width
    let words = filmWords(name)
    let { sizes = tall ? '(min-width: 480px) 420px, calc(100vw - 2rem)' : PAGE_SIZES } = handle.props
    let shared = { playsInline: true, preload: 'none', width: it.width, height: it.height, 'aria-label': it.title } as const
    let inside = (
      <>
        {sources(name)}
        {it.captions && <track kind="captions" src={filmUrl(name, 'vtt')} srcLang="en" label="English" default={it.captions === 'track'} />}
        <a href={filmUrl(name, 'h264.mp4')}>{it.title}</a>
      </>
    )
    return (
      <figure class={cx('film', className)} style={{ '--ratio': String(it.width / it.height) } as Vars} data-film={name}>
        <div class="film-player px-corners" data-state="poster">
          <div class="film-frame picture-frame" style={frame(name)}>
            <Poster name={`${name}-poster`} sizes={sizes} eager={eager} />
            <video data-film-video="" data-cuts={it.cuts?.join(' ')} {...shared}>
              {inside}
            </video>
            <FilmStart title={it.title} />
            <noscript>
              <style>{'html:not(.js) :is([data-film-video], .film-start, .film-bar) { display: none !important }'}</style>
              <video controls poster={posterUrl(name)} {...shared}>
                {inside}
              </video>
            </noscript>
          </div>
          <FilmBar seconds={it.seconds} cuts={it.cuts} captions={it.captions} />
          {!asText && <FilmPlayer />}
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
