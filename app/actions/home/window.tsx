import type { Handle } from 'remix/component'

import { film, filmUrl } from '../../films.ts'
import { FilmStart } from '../../ui/film-controls.tsx'
import { posterUrl, sources } from '../../ui/film.tsx'
import { Picture } from '../../ui/picture.tsx'
import { FilmPlayer } from '../public/film-player.tsx'
import { tenths, timecode } from '../public/lib/clock.ts'

type Vars = Record<string, string>

const FILM = 'sintel-trailer'
/** Where the playhead stands in the picture, in seconds: the frame it shows. */
const AT = 26.6

/** Left, top, width and height of something in the app's window, in the picture's own px. */
type Box = [number, number, number, number]
/** How big the pictures are: a desktop window, and a narrow one for a phone. */
const WIDE = [1600, 832]
const NARROW = [390, 581]

/** Where it is in each of them (window.css puts it there). What a phone leaves out has one place. */
function at(wide: Box, narrow?: Box): Vars {
  let places = [['wide', wide, WIDE], ['narrow', narrow, NARROW]] as const
  return Object.fromEntries(
    places.flatMap(([name, box, size]) => box?.map((n, i) => [`--${name}-${'xywh'[i]}`, `${Number(((n / size[i % 2]) * 100).toFixed(4))}%`]) ?? []),
  )
}

// The app's own icons, on its grid of 24.
const ICONS = {
  play: <path d="M6 4.2v15.6a.8.8 0 0 0 1.2.7l13-7.8a.8.8 0 0 0 0-1.4l-13-7.8a.8.8 0 0 0-1.2.7z" />,
  pause: <path d="M5.5 4h4v16h-4zM14.5 4h4v16h-4z" />,
  sound: <path d="M11 5 6.5 8.8H3v6.4h3.5L11 19zM15.5 9a4.2 4.2 0 0 1 0 6M18.8 5.7a8.9 8.9 0 0 1 0 12.6" />,
  muted: <path d="M11 5 6.5 8.8H3v6.4h3.5L11 19zM16 9.5l5 5M21 9.5l-5 5" />,
}
function AppIcon(handle: Handle<{ name: keyof typeof ICONS; when?: string }>) {
  return () => (
    <svg viewBox="0 0 24 24" aria-hidden="true" class={handle.props.when}>
      {ICONS[handle.props.name]}
    </svg>
  )
}

const Toggle = () => () => (
  <>
    <AppIcon name="play" when="when-still" />
    <AppIcon name="pause" when="when-playing" />
  </>
)

/**
 * The app, playing. Its picture leaves out everything that moves (the playhead,
 * the time, the bar under the film), and they're drawn over it here, so the
 * film can play in the preview with the playhead running through its real
 * timeline. The app's own buttons work: it's public/film-player.tsx underneath.
 * A phone shows the app as it is in a narrow window: the film, and the timeline
 * right under it.
 */
export function AppWindow() {
  let it = film(FILM)
  let scrub = { type: 'range', min: '0', max: String(it.seconds), step: '0.04', defaultValue: String(AT) } as const
  return () => (
    <div class="live film-player" data-state="poster" role="group" aria-label="The trailer, in the editor" style={{ '--at': String(AT / it.seconds) } as Vars}>
      <Picture name="hero" narrow="hero-phone" class="landing-after" eager />

      {/* a hair wider than the preview, so none of the picture's own frame shows round the film */}
      <div class="live-film" style={at([1065.4, 71.5, 519.2, 292.4], [15.5, 15.5, 359, 202.4])}>
        {/* light and silent: it plays by itself until somebody wants the film */}
        <video data-film-preview="" data-cuts={it.cuts?.join(' ')} data-levels={filmUrl(FILM, 'levels')} playsInline muted loop preload="none" aria-hidden="true" tabIndex={-1}>
          {sources('sintel-preview')}
        </video>
        <video data-film-video="" data-cuts={it.cuts?.join(' ')} playsInline preload="none" width={it.width} height={it.height} aria-label={it.title}>
          {sources(FILM)}
        </video>
        <FilmStart title={it.title} />
        <noscript>
          <style>{'html:not(.js) .live-film > :is(video, .film-start) { display: none }'}</style>
          <video controls poster={posterUrl(FILM)} playsInline preload="none" width={it.width} height={it.height} aria-label={it.title}>
            {sources(FILM)}
          </video>
        </noscript>
      </div>

      {/* the bar under it */}
      <div class="live-bar" style={at([1066, 363.4, 518, 24], [16, 217.4, 358, 40])}>
        <span class="live-large live-line" data-film-head="">
          <i class="live-done" />
          <i class="live-knob" />
        </span>
        <input data-film-scrub="" {...scrub} aria-label="Where you are in the trailer" />
      </div>
      <button type="button" class="live-button" data-film-toggle="" aria-label="Play" aria-keyshortcuts="k" style={at([1060, 387.4, 28, 28], [4, 257.4, 40, 40])}>
        <Toggle />
      </button>
      <span class="live-large live-now" data-film-now="tenths" aria-hidden="true" style={at([1092, 393.7, 44, 15], [48, 269.7, 44, 15])}>
        {tenths(AT)}
      </span>
      <button type="button" class="live-button" data-film-mute="" aria-label="Turn the sound off" aria-keyshortcuts="m" style={at([1416, 387.4, 28, 28], [256, 257.4, 40, 40])}>
        <AppIcon name="sound" when="when-loud" />
        <AppIcon name="muted" when="when-muted" />
      </button>
      <button type="button" class="live-button" data-film-full="film" aria-label="Full screen" aria-keyshortcuts="f" style={at([1562, 387.4, 28, 28], [346, 257.4, 40, 40])} />

      {/* the timeline: the same controls again, for the pointer */}
      <b class="live-large live-code" data-film-code="" aria-hidden="true" style={at([304, 562.3, 84, 15])}>
        {timecode(AT)}
      </b>
      <button type="button" class="live-button live-filled" data-film-toggle="" aria-hidden="true" tabIndex={-1} style={at([478, 558, 24, 24])}>
        <Toggle />
      </button>
      <div class="live-tracks" style={at([392, 586, 1208, 246], [88, 301.4, 286, 279.6])}>
        <i class="live-head" data-film-head="" />
        <input data-film-scrub="" {...scrub} aria-hidden="true" tabIndex={-1} />
      </div>
      <FilmPlayer />
    </div>
  )
}
