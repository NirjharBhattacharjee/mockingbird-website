import { MadeFrom } from './made-from.tsx'
import { Picture } from './picture.tsx'
import { WIDE_SIZES, Wide } from './wide.tsx'

// The tracks of the trailer's timeline, top to bottom, by the names they have
// in the editor. Where each one is in the picture is in hands.css, by its id.
const TRACKS = [
  {
    id: 'v2',
    name: 'Overlays',
    words: 'Titles, graphics and cutaways, over the film. Here it’s the captions and the big title at the end. Drag an end to show one for longer.',
  },
  {
    id: 'v1',
    name: 'Main',
    words: 'The cut itself, 21 clips of it. Trim a clip by its ends, split it, move it earlier or later, or delete it.',
  },
  {
    id: 'a1',
    name: 'Voice',
    words: 'Each clip’s own sound, as a wave. Look just after 0:12. One sound runs on under the next picture: the agent made an L cut.',
  },
  {
    id: 'a2',
    name: 'Music',
    words: 'Music and sound effects. Here it’s a piece of the film’s score, the dragon, and the hit under the title. Each starts when you say.',
  },
  {
    id: 'c1',
    name: 'Captions',
    words: 'Word by word captions, and a list of every word to fix. They’re off here, because the agent drew this trailer’s own. They’re up on Overlays.',
  },
]

/**
 * The finished trailer's timeline, as wide as the page. Pick a track, by its
 * name or in the picture, and the others dim. They're radio buttons, so it
 * works without JavaScript and the arrow keys move between them.
 */
export function Tracks() {
  return () => (
    <div class="tracks">
      <fieldset class="track-names">
        <legend class="sr-only">Tracks of the timeline</legend>
        <label>
          <input type="radio" class="sr-only" name="track" id="track-all" checked />
          All of it
        </label>
        {TRACKS.map(({ id, name }) => (
          <label class={`track-${id}`}>
            <input type="radio" class="sr-only" name="track" id={`track-${id}`} />
            <b>{id.toUpperCase()}</b> {name}
          </label>
        ))}
      </fieldset>
      <Wide label="The trailer’s timeline">
        <div class="track-picture px-corners">
          <Picture name="timeline" sizes={WIDE_SIZES} />
          <div class="track-light" aria-hidden="true" />
          {TRACKS.map(({ id }) => <label class={`track-row track-${id}`} for={`track-${id}`} />)}
        </div>
      </Wide>
      <div class="track-words" aria-live="polite">
        <p data-track="all">The finished trailer, as the agent left it: 21 clips in 40 seconds, with their voices, music, captions and a title.</p>
        {TRACKS.map(({ id, words }) => <p data-track={id}>{words}</p>)}
      </div>
      <MadeFrom id="sintel" />
    </div>
  )
}
