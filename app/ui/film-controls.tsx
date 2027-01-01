import type { Handle } from 'remix/component'

import { clock } from '../actions/public/lib/clock.ts'

type Vars = Record<string, string>

// Drawn on a grid of 12, like the site's other pixels.
const ICONS = {
  play: 'M1 0h2v12H1zM3 1h2v10H3zM5 2h2v8H5zM7 3h2v6H7zM9 4h1v4H9zM10 5h1v2h-1z',
  pause: 'M2 1h3v10H2zM7 1h3v10H7z',
  sound: 'M0 4h2v4H0zM2 3h2v6H2zM4 1h2v10H4zM8 4h1v4H8zM10 2h1v8h-1z',
  muted: 'M0 4h2v4H0zM2 3h2v6H2zM4 1h2v10H4zM7 4h1v1H7zM8 5h1v1H8zM9 6h1v1H9zM10 7h1v1h-1zM10 4h1v1h-1zM9 5h1v1H9zM8 6h1v1H8zM7 7h1v1H7z',
  captions: 'M0 1h12v1H0zM0 10h12v1H0zM0 2h1v8H0zM11 2h1v8h-1zM2 5h3v1H2zM6 5h4v1H6zM2 7h5v1H2zM8 7h2v1H8z',
  full: 'M0 0h4v1H1v3H0zM8 0h4v4h-1V1H8zM0 8h1v3h3v1H0zM11 8h1v4H8v-1h3z',
}

export function Icon(handle: Handle<{ name: keyof typeof ICONS; class?: string }>) {
  return () => (
    <svg viewBox="0 0 12 12" aria-hidden="true" class={handle.props.class} shape-rendering="crispEdges">
      <path d={ICONS[handle.props.name]} />
    </svg>
  )
}

/** The button over the poster: the way in, and back in at the end. */
export function FilmStart(handle: Handle<{ title: string }>) {
  return () => (
    <button type="button" class="film-start" data-film-start="">
      <span class="film-start-face">
        <Icon name="play" />
        <span data-film-start-label="">Play</span>
      </span>
      <span class="sr-only">: {handle.props.title}</span>
    </button>
  )
}

export interface FilmBarProps {
  seconds: number
  cuts?: number[]
  captions?: 'track' | 'drawn'
  /** What full screen fills the screen with: the film and its bar, or just the film. */
  full?: '' | 'film'
}

/**
 * The bar under a film, like the editor's timeline: its own clips with a red
 * playhead over them, then play, the time, sound, captions and full screen.
 * public/film-player.tsx runs it.
 */
export function FilmBar(handle: Handle<FilmBarProps>) {
  return () => {
    let { seconds, cuts = [0], captions, full = '' } = handle.props
    let part = (time: number) => `${((time / seconds) * 100).toFixed(2)}%`
    return (
      <div class="film-bar">
        <div class="film-timeline">
          {cuts.map((cut, i) => (
            <i class="film-clip" style={{ left: part(cut), width: part((cuts[i + 1] ?? seconds) - cut) } as Vars} />
          ))}
          <i class="film-playhead" data-film-head="" />
          <input data-film-scrub="" type="range" min="0" max={String(seconds)} step="0.1" defaultValue="0" aria-label="Where you are in the film" />
        </div>
        <div class="film-buttons">
          <button type="button" data-film-toggle="" aria-label="Play" aria-keyshortcuts="k">
            <Icon name="play" class="when-still" />
            <Icon name="pause" class="when-playing" />
          </button>
          <span class="film-time">
            <b data-film-now="">0:00</b>
            <span> / {clock(seconds)}</span>
          </span>
          <button type="button" data-film-mute="" aria-label="Turn the sound off" aria-keyshortcuts="m">
            <Icon name="sound" class="when-loud" />
            <Icon name="muted" class="when-muted" />
          </button>
          {captions && (
            <button type="button" data-film-captions="" aria-label="Captions" aria-pressed={captions === 'track' ? 'true' : 'false'} aria-keyshortcuts="c">
              <Icon name="captions" />
            </button>
          )}
          <button type="button" data-film-full={full} aria-label="Full screen" aria-keyshortcuts="f">
            <Icon name="full" />
          </button>
        </div>
      </div>
    )
  }
}
