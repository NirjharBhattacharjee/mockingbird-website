import { Compare } from '../../ui/compare.tsx'
import { Tabs } from '../../ui/layout.tsx'
import { MadeFrom } from '../../ui/made-from.tsx'
import { Picture } from '../../ui/picture.tsx'
import { Section } from '../../ui/section.tsx'
import { Tracks } from '../../ui/tracks.tsx'
import { WIDE_SIZES, Wide } from '../../ui/wide.tsx'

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

// The colour pages beside the timeline, by the editor's own names.
const PAGES = [
  ['Basic', 'Light, colour and five ready-made looks. Every slider shows its number, and a number can be typed.'],
  ['Hex', 'Seven hexagons of pixels. Press a colour in one to push the shadows, the midtones or the highlights towards it.'],
  ['Curves', 'Bend the light, or move one hue and leave the others where they are.'],
  ['Finish', 'Film grain, halation, bloom, diffusion, a vignette and sharpening.'],
  ['Match', 'Give it a still or a video whose colour you like, and the clip takes it on.'],
] as const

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
      <div class="grade-pages">
        <h3 class="grade-title">Or do it yourself</h3>
        <p class="grade-words">Five pages sit beside the timeline, with a scope that reads the picture as you change it.</p>
        <Tabs
          name="colour"
          label="Colour pages"
          tabs={PAGES.map(([label, words]) => ({
            label,
            body: (
              <>
                <Wide label={`The ${label} page`}>
                  <Picture name={`dock-${label.toLowerCase()}`} sizes={WIDE_SIZES} />
                </Wide>
                <p class="grade-page-words">{words}</p>
              </>
            ),
          }))}
        />
        <MadeFrom id="sintel" />
      </div>
      <div class="grade-match">
        <div class="grade-match-words">
          <h3 class="grade-title">Borrow the colour of a film you like</h3>
          <p class="grade-words">
            Here Match was given a still from that valley and a shot from another film, with a sky as orange as it gets. It set the light, the curves and the colours. If that’s more than you want, turn down its strength.
          </p>
          <Picture name="spring-reference" sizes="(min-width: 1024px) 420px, calc(100vw - 2rem)" caption="The still it was given" />
          <p class="grade-closer">
            <strong>36%</strong> closer to the reference
          </p>
        </div>
        <div>
          <Compare before="sintel-as-shot" after="sintel-matched" names={['As shot', 'Matched']} label="Compare the shot before and after Match" sizes="(min-width: 1024px) 1600px, 180vw" />
          <MadeFrom id="sintel" />
        </div>
      </div>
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
