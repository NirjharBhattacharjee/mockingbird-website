import { Compare } from '../../ui/compare.tsx'
import { Tabs } from '../../ui/layout.tsx'
import { MadeFrom } from '../../ui/made-from.tsx'
import { Picture } from '../../ui/picture.tsx'
import { Section } from '../../ui/section.tsx'
import { WIDE_SIZES, Wide } from '../../ui/wide.tsx'

// What the agent set on this shot, by the editor's own names, from the edit's
// project file.
const SETTINGS: [name: string, value: string][] = [
  ['Exposure', '0.45'],
  ['Contrast', '0.88'],
  ['Temp', '85'],
  ['Tint', '16'],
  ['Saturation', '0.74'],
  ['Lift', '0.03'],
  ['Warm film', '0.4'],
  ['Grain', '0.12'],
  ['Halation', '0.15'],
  ['Bloom', '0.15'],
]

const PAGES = [
  ['Basic', 'Light, colour and five ready-made looks. Every slider shows its number, and a number can be typed.'],
  ['Hex', 'Seven hexagons of pixels. Press a colour in one to push the shadows, the midtones or the highlights towards it.'],
  ['Curves', 'Bend the light, or move one hue and leave the others where they are.'],
  ['Finish', 'Film grain, halation, bloom, diffusion, a vignette and sharpening.'],
  ['Match', 'Give it a still or a video whose colour you like, and the clip takes it on.'],
] as const

export function Colour() {
  return () => (
    <Section
      id="colour"
      title="The agent saw one shot was too teal"
      lede="It graded all eight shots of this piece, looked through its own draft, and went back for the last one. Drag the line to see what it changed."
    >
      <Compare before="spring-as-shot" after="spring-graded" label="Compare the shot before and after the grade" sizes="(min-width: 1400px) 1320px, (min-width: 768px) calc(100vw - 2rem), 180vw" />
      <div class="grade-notes">
        <div>
          <blockquote class="grade-quote">“The last valley still looks teal beside the golden shots.”</blockquote>
          <p class="grade-words">
            So it let in more light, warmed it, and turned the teal of the mountains into a quiet grey-blue. A little of the Warm film look, grain and glow went over the top.
          </p>
          <MadeFrom id="spring" />
        </div>
        <dl class="grade-settings">
          {SETTINGS.map(([name, value]) => (
            <div>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
          <div>
            <dt>Teal</dt>
            <dd class="grade-swatches">
              <span style={{ background: '#1f6a80' }} />
              <span style={{ background: '#566a74' }} />
              <span class="sr-only">becomes grey-blue</span>
            </dd>
          </div>
        </dl>
      </div>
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
    </Section>
  )
}
