import { MadeFrom } from '../../ui/made-from.tsx'
import { Picture } from '../../ui/picture.tsx'
import { Section } from '../../ui/section.tsx'
import { Tracks } from '../../ui/tracks.tsx'

const JOBS = [
  ['hand-trim', 'Trim', 'Pick a clip and drag either end. Or type the second it starts and the second it ends.'],
  ['hand-split', 'Split', 'Put the playhead where you want the cut and press S.'],
  ['hand-words', 'Fix a word', 'A name was heard wrong? Pick it in the list and type it right. The caption changes with it.'],
] as const

// The editor's own list of keys, word for word.
const KEYS: [keys: string[], does: string][] = [
  [['Space'], 'plays and pauses'],
  [['←', '→'], 'step a frame'],
  [['S'], 'splits the clip at the player'],
  [['Ctrl or ⌘', 'scroll'], 'zooms the timeline'],
]

export function Hands() {
  return () => (
    <Section
      id="hands"
      title="Then change anything by hand"
      lede="The agent’s edit is an ordinary timeline, and it’s yours. This is the trailer’s, straight from the app. Press a track to see what’s on it."
    >
      <Tracks />
      <ul class="hand-jobs">
        {JOBS.map(([picture, title, words]) => (
          <li class={picture}>
            <div>
              <h3>{title}</h3>
              <p>{words}</p>
            </div>
            <Picture name={picture} sizes="(min-width: 1024px) 900px, (min-width: 768px) calc(100vw - 2rem), 810px" />
          </li>
        ))}
      </ul>
      <MadeFrom id="tears" />
      <dl class="hand-keys">
        {KEYS.map(([keys, does]) => (
          <div>
            <dt>{keys.map((key) => <kbd class="kbd">{key}</kbd>)}</dt>
            <dd>{does}</dd>
          </div>
        ))}
      </dl>
      <p class="hand-safe">Every change is saved as a version, so you can always go back to the one before.</p>
    </Section>
  )
}
