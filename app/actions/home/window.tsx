import type { Handle } from 'remix/component'

import { film } from '../../films.ts'
import { FilmStart } from '../../ui/film-controls.tsx'
import { sources } from '../../ui/film.tsx'
import { Picture } from '../../ui/picture.tsx'
import { FilmPlayer } from '../public/film-player.tsx'
import { tenths, timecode } from '../public/lib/clock.ts'

type Vars = Record<string, string>

const FILM = 'sintel-trailer'
/** Where the playhead stands in the picture, in seconds: the frame it shows. */
const AT = 26.6

/** A place in the app's window, in the picture's own 1600 by 1000 px. */
const at = (x: number, y: number, width: number, height: number) =>
  ({ left: `${x / 16}%`, top: `${y / 10}%`, width: `${width / 16}%`, height: `${height / 10}%` }) as Vars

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
 */
export function AppWindow() {
  let it = film(FILM)
  let scrub = { type: 'range', min: '0', max: String(it.seconds), step: '0.04', defaultValue: String(AT) } as const
  return () => (
    <div class="live film-player" data-state="poster" role="group" aria-label="The trailer, in the editor" style={{ '--at': String(AT / it.seconds) } as Vars}>
      {/* a phone moves in close on it */}
      <Picture name="player" class="landing-after" eager sizes="(min-width: 1400px) 1320px, (min-width: 768px) calc(100vw - 2rem), 800px" />

      {/* a hair wider than the preview, so none of the picture's own frame shows round the film */}
      <div class="live-film" style={at(1065.4, 71.5, 519.2, 292.4)}>
        <video data-film-video="" data-cuts={it.cuts?.join(' ')} playsInline preload="none" width={it.width} height={it.height} aria-label={it.title}>
          {sources(FILM)}
        </video>
        <FilmStart title={it.title} />
      </div>

      {/* the bar under it */}
      <div class="live-bar" style={at(1066, 363.4, 518, 24)}>
        <span class="live-large live-line">
          <i class="live-done" />
          <i class="live-knob" />
        </span>
        <input data-film-scrub="" {...scrub} aria-label="Where you are in the trailer" />
      </div>
      <button type="button" class="live-button" data-film-toggle="" aria-label="Play" aria-keyshortcuts="k" style={at(1060, 387.4, 28, 28)}>
        <Toggle />
      </button>
      <span class="live-large live-now" data-film-now="tenths" aria-hidden="true" style={at(1092, 393.7, 44, 15)}>
        {tenths(AT)}
      </span>
      <button type="button" class="live-button" data-film-mute="" aria-label="Turn the sound off" aria-keyshortcuts="m" style={at(1416, 387.4, 28, 28)}>
        <AppIcon name="sound" when="when-loud" />
        <AppIcon name="muted" when="when-muted" />
      </button>
      <button type="button" class="live-button" data-film-full="film" aria-label="Full screen" aria-keyshortcuts="f" style={at(1562, 387.4, 28, 28)} />

      {/* the timeline: the same controls again, for the pointer */}
      <b class="live-large live-code" data-film-code="" aria-hidden="true" style={at(304, 660.3, 84, 15)}>
        {timecode(AT)}
      </b>
      <button type="button" class="live-button live-filled" data-film-toggle="" aria-hidden="true" tabIndex={-1} style={at(478, 656, 24, 24)}>
        <Toggle />
      </button>
      <div class="live-tracks" style={at(392, 684, 1208, 272)}>
        <i class="live-head" />
        <input data-film-scrub="" {...scrub} aria-hidden="true" tabIndex={-1} />
      </div>
      <FilmPlayer />
    </div>
  )
}
