import type { Handle, RemixNode } from 'remix/component'

import type { CreditId } from '../../credits.ts'
import { media, mediaUrl, webpWidth } from '../../media.ts'
import { RECORDED, recording } from '../../recordings.ts'
import { Icon } from '../../ui/film-controls.tsx'
import { MadeFrom } from '../../ui/made-from.tsx'
import { Section } from '../../ui/section.tsx'
import { Recordings } from '../public/recordings.tsx'

type Vars = Record<string, string>

// The tabs of the editor's bottom panel, by its own names, and what somebody
// does on each in its recording. `also` is a second film in the picture.
const TABS: { name: string; title: string; words: string; also?: CreditId }[] = [
  { name: 'Basic', title: 'Light, colour and looks', words: 'Drag a slider, or type its number. Five looks are ready to press. The scope shows how bright the picture is, from black at the bottom to white at the top.' },
  { name: 'Hex', title: 'Push a colour', words: 'Here the shadows go towards teal and the midtones towards violet, and a brown sky turns to dusk.' },
  { name: 'Curves', title: 'Bend the light', words: 'Pull one end of the line up and the other down. The sun gets brighter, and the roofs under it darker.' },
  { name: 'Finish', title: 'The last touches', words: 'Glow round the bright parts, darker corners, film grain. Each one is a slider.' },
  { name: 'Match', title: 'Borrow a film’s colour', words: 'Give it a picture you like, and the shot takes its colour. This one came 36% closer, by the editor’s own measure.', also: 'spring' },
]
const STEPS = [
  ['Trim', 'Drag a clip’s end. The clips after it follow.'],
  ['Split', 'Go to where you want the cut, and press S.'],
  ['Fix a word', 'It heard “Tom”. Make it “Thom”, and the caption changes.'],
]

/** The last moment of a recording: what shows until it plays, and all there is without JavaScript. */
function Still(handle: Handle<{ name: string }>) {
  return () => {
    let { name } = handle.props
    let wide = media(`hand-${name}`)
    let files = (of: string) => media(of).widths.map((w) => `${mediaUrl(of, w, 'avif')} ${w}w`).join(', ')
    return (
      <picture>
        <source type="image/avif" media="(max-width: 1023px)" srcSet={files(`hand-${name}-phone`)} sizes="(min-width: 480px) 448px, calc(100vw - 2rem)" />
        <source type="image/avif" srcSet={files(`hand-${name}`)} sizes="(min-width: 1400px) 1320px, calc(100vw - 2rem)" />
        <img src={mediaUrl(`hand-${name}`, webpWidth(wide), 'webp')} alt={recording(name).alt} width={wide.width} height={wide.height} loading="lazy" decoding="async" />
      </picture>
    )
  }
}

export function Hands() {
  let panel = (tab: string, words: RemixNode, also?: CreditId) => {
    let name = tab.toLowerCase()
    let { credit, version, steps } = recording(name)
    let { mocha, latte } = media(`hand-${name}`).mosaic
    return (
      <div class="tabpanel" data-recording={name} data-version={version} data-steps={steps.join(' ')}>
        <figure class={`hand hand-${name}`} data-flavours={RECORDED.join(' ')}>
          <div class="hand-frame picture-frame" style={{ '--mosaic-mocha': `url(${mocha})`, '--mosaic-latte': `url(${latte})` } as Vars}>
            <Still name={name} />
            <video muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
          </div>
          <figcaption class="hand-words">
            {words}
            <button type="button" class="hand-toggle" data-toggle="" aria-label="Play the recording">
              <Icon name="play" />
              <Icon name="pause" />
            </button>
          </figcaption>
        </figure>
        <MadeFrom id={credit as CreditId} />
        {also && <MadeFrom id={also} />}
      </div>
    )
  }
  return () => (
    <Section id="hands" title="Then change anything by hand" lede="Your agent’s cut is an ordinary timeline, and it’s yours. Press a tab to see it used.">
      <div class="tabs hand-window" data-recordings="">
        <fieldset class="tablist">
          <legend class="sr-only">Tabs of the editor</legend>
          {['Timeline', ...TABS.map(({ name }) => name)].map((name, i) => (
            <label>
              <input type="radio" class="sr-only" name="hand" value={name.toLowerCase()} checked={i === 0} />
              {name}
            </label>
          ))}
        </fieldset>
        {panel(
          'Timeline',
          <ol class="hand-steps">
            {STEPS.map(([name, words]) => (
              <li>
                <button type="button" data-step="">
                  <strong>{name}</strong>
                  <span>{words}</span>
                </button>
              </li>
            ))}
          </ol>,
        )}
        {TABS.map(({ name, title, words, also }) =>
          panel(
            name,
            <>
              <h3>{title}</h3>
              <p>{words}</p>
            </>,
            also,
          ),
        )}
        <Recordings />
      </div>
      <p class="hand-safe">Every change is kept as a version, so you can always go back to the one before.</p>
    </Section>
  )
}
