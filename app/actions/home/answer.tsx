import { film } from '../../films.ts'
import { FilmBar, FilmStart } from '../../ui/film-controls.tsx'
import { Poster, frame, sources } from '../../ui/film.tsx'
import { FilmPlayer } from '../public/film-player.tsx'

const FILM = 'sintel-trailer'

/**
 * Where the story ends: the question the app really asked, drawn as the app
 * draws it, and the trailer. Say yes and it plays, with the playhead on the
 * timeline the story has built under it. public/story.tsx answers the buttons.
 */
export function Answer() {
  let it = film(FILM)
  return () => (
    <div class="story-answer film-player" data-state="poster" role="group" aria-label="The draft, and the question">
      <div class="story-ask">
        <p class="story-needs">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M9.3 9.2a2.8 2.8 0 0 1 5.4.9c0 1.9-2.7 2.3-2.7 3.9M12 17.2v.1" />
          </svg>
          The agent needs you
        </p>
        <p data-story-says="" aria-live="polite">
          Use the titles and graphics you've seen in "Sintel"?
        </p>
        <div class="story-choice">
          <button type="button" data-story-no="">
            No
          </button>
          <button type="button" data-story-yes="">
            Yes
          </button>
        </div>
      </div>
      <div class="story-film">
        <div class="film-frame picture-frame px-corners" style={frame(FILM)}>
          <Poster name={`${FILM}-poster`} sizes="(min-width: 1100px) 660px, calc(100vw - 2rem)" />
          <video data-film-video="" data-cuts={it.cuts?.join(' ')} playsInline preload="none" width={it.width} height={it.height} aria-label={it.title}>
            {sources(FILM)}
          </video>
          <FilmStart title={it.title} />
        </div>
        <FilmBar seconds={it.seconds} cuts={it.cuts} full="film" />
      </div>
      {/* the story's own timeline: the same slider again, for the pointer */}
      <div class="story-scrub">
        <i class="story-head" />
        <input data-film-scrub="" type="range" min="0" max={String(it.seconds)} step="0.04" defaultValue="0" aria-hidden="true" tabIndex={-1} />
      </div>
      <FilmPlayer />
    </div>
  )
}
