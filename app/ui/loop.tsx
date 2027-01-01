import type { Handle, RemixNode } from 'remix/component'

import { cx } from '../actions/public/lib/events.ts'
import { LoopPlayer } from '../actions/public/loop-player.tsx'
import { film } from '../films.ts'
import { Icon } from './film-controls.tsx'
import { MadeFrom, Poster, frame, posterUrl, sources } from './film.tsx'
import { PAGE_SIZES } from './picture.tsx'

export interface LoopProps {
  /** Its name in content/films: one made with --loop. */
  name: string
  caption?: RemixNode
  /** How wide it's drawn, for the browser to pick a still by. The page column by default. */
  sizes?: string
  class?: string
}

/**
 * A short silent film that plays by itself while it's on screen, and can be
 * stopped. Until then, and with reduced motion or data saver, it's a still. A
 * page that shows one needs <Pictures /> too.
 */
export function Loop(handle: Handle<LoopProps>) {
  return () => {
    let { name, caption, sizes = PAGE_SIZES, class: className } = handle.props
    let it = film(name)
    let shared = { muted: true, loop: true, playsInline: true, preload: 'none', width: it.width, height: it.height, 'aria-label': it.alt } as const
    return (
      <figure class={cx('film loop', className)} data-loop={name}>
        <div class="loop-frame film-frame picture-frame px-corners" style={frame(name)}>
          <Poster name={`${name}-poster`} sizes={sizes} />
          <video data-loop-video="" {...shared}>
            {sources(name)}
          </video>
          <button type="button" class="loop-toggle" data-loop-toggle="" aria-label="Play">
            <Icon name="play" />
            <Icon name="pause" />
          </button>
          <noscript>
            <style>{'html:not(.js) :is([data-loop-video], .loop-toggle) { display: none !important }'}</style>
            <video controls poster={posterUrl(name)} {...shared}>
              {sources(name)}
            </video>
          </noscript>
          <LoopPlayer />
        </div>
        <figcaption>
          {caption && <span class="film-caption">{caption}</span>}
          <MadeFrom id={it.credit} />
        </figcaption>
      </figure>
    )
  }
}
